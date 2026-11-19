import {expect, test} from 'vitest';
import {prepareSwingRequest} from './swingWorkspace.js';
import {swingRuntimeFiles} from '../data/swingRuntime.js';

const STUDENT = `import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionListener;

public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Test");
        frame.add(new JButton("OK"), BorderLayout.CENTER);
        frame.setVisible(true);
    }
}
`;

test('rewrites javax.swing/java.awt imports to flat swingx package', () => {
  const out = prepareSwingRequest({mode: 'swing', files: {'Main.java': STUDENT}});
  expect(out.files['Main.java']).toContain('import swingx.*;');
  expect(out.files['Main.java']).not.toMatch(/javax\.swing|java\.awt/);
  // runtime classes live in the single flat swingx package
  for (const src of Object.values(swingRuntimeFiles)) {
    expect(src).toMatch(/^package swingx;/m);
  }
});

test('injects runtime files and a SwingLauncher with UI exports', () => {
  const out = prepareSwingRequest({mode: 'swing', files: {'Main.java': STUDENT}});
  expect(out.mainClass).toBe('SwingLauncher');
  expect(out.files['SwingLauncher.java']).toContain('swingx.UiBridge');
  expect(out.files['SwingLauncher.java']).toContain('frame()');
  expect(out.files['SwingLauncher.java']).toContain('uiEvent(int id, String type, String data)');
  expect(out.files['BorderLayout.java']).toBeDefined();
  expect(out.files['JFrame.java']).toBeDefined();
});

test('student file named like a runtime class cannot shadow it', () => {
  const out = prepareSwingRequest({mode: 'swing', files: {'Main.java': STUDENT, 'JButton.java': 'public class JButton {}'}});
  expect(out.files['JButton.java']).toContain('package swingx;');
});

test('respects student package for launcher and mainClass', () => {
  const src = 'package demo;\n' + STUDENT;
  const out = prepareSwingRequest({mode: 'swing', files: {'Main.java': src}});
  expect(out.mainClass).toBe('demo.SwingLauncher');
  expect(out.files['demo/SwingLauncher.java']).toContain('package demo;');
});

test('non-swing requests pass through untouched', () => {
  const req = {mode: 'game', files: {'Main.java': STUDENT}};
  expect(prepareSwingRequest(req)).toBe(req);
});
