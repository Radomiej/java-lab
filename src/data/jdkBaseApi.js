// Deklaracje bazowych typów JDK dla podpowiedzi edytora — same sygnatury
// `public`, parsowane przez parseJavaApi (bez implementacji). To nie jest
// runtime: kod ucznia i tak kompiluje classlib TeaVM / runtime swingx.
export const jdkBaseApiFiles = {
  "Object.java": `public class Object {
    public String toString() {}
    public boolean equals(Object obj) {}
    public int hashCode() {}
  }`,
  "String.java": `public final class String extends Object {
    public int length() {}
    public char charAt(int index) {}
    public int codePointAt(int index) {}
    public String substring(int beginIndex) {}
    public String substring(int beginIndex, int endIndex) {}
    public boolean equals(Object anObject) {}
    public boolean equalsIgnoreCase(String anotherString) {}
    public int compareTo(String anotherString) {}
    public int compareToIgnoreCase(String str) {}
    public boolean contains(CharSequence s) {}
    public boolean startsWith(String prefix) {}
    public boolean endsWith(String suffix) {}
    public int indexOf(int ch) {}
    public int indexOf(String str) {}
    public int indexOf(String str, int fromIndex) {}
    public int lastIndexOf(String str) {}
    public String trim() {}
    public String strip() {}
    public boolean isEmpty() {}
    public boolean isBlank() {}
    public String toLowerCase() {}
    public String toUpperCase() {}
    public String replace(char oldChar, char newChar) {}
    public String replace(CharSequence target, CharSequence replacement) {}
    public String replaceAll(String regex, String replacement) {}
    public String[] split(String regex) {}
    public static String join(CharSequence delimiter, CharSequence... elements) {}
    public String concat(String str) {}
    public char[] toCharArray() {}
    public byte[] getBytes() {}
    public static String valueOf(Object obj) {}
    public static String valueOf(int i) {}
    public static String valueOf(long l) {}
    public static String valueOf(double d) {}
    public static String valueOf(float f) {}
    public static String valueOf(char c) {}
    public static String valueOf(boolean b) {}
    public static String format(String format, Object... args) {}
    public String toString() {}
  }`,
  "StringBuilder.java": `public final class StringBuilder extends Object {
    public StringBuilder() {}
    public StringBuilder(String str) {}
    public StringBuilder(int capacity) {}
    public StringBuilder append(Object obj) {}
    public StringBuilder append(String str) {}
    public StringBuilder append(int i) {}
    public StringBuilder append(long l) {}
    public StringBuilder append(double d) {}
    public StringBuilder append(float f) {}
    public StringBuilder append(char c) {}
    public StringBuilder append(boolean b) {}
    public StringBuilder append(char[] str) {}
    public StringBuilder insert(int offset, String str) {}
    public StringBuilder delete(int start, int end) {}
    public StringBuilder deleteCharAt(int index) {}
    public StringBuilder replace(int start, int end, String str) {}
    public StringBuilder reverse() {}
    public int length() {}
    public int capacity() {}
    public char charAt(int index) {}
    public void setCharAt(int index, char ch) {}
    public void setLength(int newLength) {}
    public int indexOf(String str) {}
    public String substring(int start) {}
    public String toString() {}
  }`,
  "Math.java": `public final class Math extends Object {
    public static final double E = 2.718281828459045;
    public static final double PI = 3.141592653589793;
    public static int abs(int a) {}
    public static long abs(long a) {}
    public static float abs(float a) {}
    public static double abs(double a) {}
    public static int max(int a, int b) {}
    public static long max(long a, long b) {}
    public static float max(float a, float b) {}
    public static double max(double a, double b) {}
    public static int min(int a, int b) {}
    public static long min(long a, long b) {}
    public static float min(float a, float b) {}
    public static double min(double a, double b) {}
    public static double pow(double a, double b) {}
    public static double sqrt(double a) {}
    public static double cbrt(double a) {}
    public static long round(float a) {}
    public static long round(double a) {}
    public static double ceil(double a) {}
    public static double floor(double a) {}
    public static double rint(double a) {}
    public static double random() {}
    public static int random(int bound) {}
    public static double sin(double a) {}
    public static double cos(double a) {}
    public static double tan(double a) {}
    public static double asin(double a) {}
    public static double acos(double a) {}
    public static double atan(double a) {}
    public static double atan2(double y, double x) {}
    public static double toRadians(double angdeg) {}
    public static double toDegrees(double angrad) {}
    public static double exp(double a) {}
    public static double log(double a) {}
    public static double log10(double a) {}
    public static double hypot(double x, double y) {}
    public static double signum(double d) {}
    public static int floorMod(int x, int y) {}
    public static long floorMod(long x, long y) {}
    public static int addExact(int x, int y) {}
    public static int multiplyExact(int x, int y) {}
  }`,
  "Integer.java": `public final class Integer extends Number {
    public static final int MAX_VALUE = 2147483647;
    public static final int MIN_VALUE = -2147483648;
    public static final int SIZE = 32;
    public static final Class TYPE = null;
    public Integer(int value) {}
    public Integer(String s) {}
    public static int parseInt(String s) {}
    public static int parseInt(String s, int radix) {}
    public static Integer valueOf(int i) {}
    public static Integer valueOf(String s) {}
    public int intValue() {}
    public double doubleValue() {}
    public float floatValue() {}
    public long longValue() {}
    public static int compare(int x, int y) {}
    public int compareTo(Integer anotherInteger) {}
    public static int sum(int a, int b) {}
    public static int max(int a, int b) {}
    public static int min(int a, int b) {}
    public static String toString(int i) {}
    public static String toString(int i, int radix) {}
    public static String toHexString(int i) {}
    public static String toBinaryString(int i) {}
    public static int bitCount(int i) {}
    public String toString() {}
    public boolean equals(Object obj) {}
    public int hashCode() {}
  }`,
  "Double.java": `public final class Double extends Number {
    public static final double MAX_VALUE = 1.7976931348623157E308;
    public static final double MIN_VALUE = 4.9E-324;
    public static final double NaN = 0.0;
    public static final double POSITIVE_INFINITY = 1.0;
    public static final double NEGATIVE_INFINITY = -1.0;
    public static final Class TYPE = null;
    public Double(double value) {}
    public Double(String s) {}
    public static double parseDouble(String s) {}
    public static Double valueOf(double d) {}
    public static Double valueOf(String s) {}
    public double doubleValue() {}
    public int intValue() {}
    public float floatValue() {}
    public long longValue() {}
    public static int compare(double d1, double d2) {}
    public int compareTo(Double anotherDouble) {}
    public static double sum(double a, double b) {}
    public static double max(double a, double b) {}
    public static double min(double a, double b) {}
    public static boolean isNaN(double v) {}
    public static boolean isInfinite(double v) {}
    public static boolean isFinite(double d) {}
    public static String toString(double d) {}
    public String toString() {}
    public boolean equals(Object obj) {}
  }`,
  "Float.java": `public final class Float extends Number {
    public static final float MAX_VALUE = 3.4028235E38f;
    public static final float MIN_VALUE = 1.4E-45f;
    public static final float NaN = 0.0f;
    public static final float POSITIVE_INFINITY = 1.0f;
    public static final float NEGATIVE_INFINITY = -1.0f;
    public Float(float value) {}
    public Float(double value) {}
    public Float(String s) {}
    public static float parseFloat(String s) {}
    public static Float valueOf(float f) {}
    public static Float valueOf(String s) {}
    public float floatValue() {}
    public double doubleValue() {}
    public int intValue() {}
    public long longValue() {}
    public static int compare(float f1, float f2) {}
    public int compareTo(Float anotherFloat) {}
    public static float sum(float a, float b) {}
    public static float max(float a, float b) {}
    public static float min(float a, float b) {}
    public static boolean isNaN(float v) {}
    public static boolean isInfinite(float v) {}
    public static String toString(float f) {}
    public String toString() {}
    public boolean equals(Object obj) {}
  }`,
  "Long.java": `public final class Long extends Number {
    public static final long MAX_VALUE = 9223372036854775807L;
    public static final long MIN_VALUE = -9223372036854775808L;
    public Long(long value) {}
    public Long(String s) {}
    public static long parseLong(String s) {}
    public static long parseLong(String s, int radix) {}
    public static Long valueOf(long l) {}
    public static Long valueOf(String s) {}
    public long longValue() {}
    public int intValue() {}
    public double doubleValue() {}
    public float floatValue() {}
    public static int compare(long x, long y) {}
    public int compareTo(Long anotherLong) {}
    public static long sum(long a, long b) {}
    public static long max(long a, long b) {}
    public static long min(long a, long b) {}
    public static String toString(long i) {}
    public String toString() {}
  }`,
  "Short.java": `public final class Short extends Number {
    public static final short MAX_VALUE = 32767;
    public static final short MIN_VALUE = -32768;
    public Short(short value) {}
    public Short(String s) {}
    public static short parseShort(String s) {}
    public static short parseShort(String s, int radix) {}
    public static Short valueOf(short s) {}
    public static Short valueOf(String s) {}
    public short shortValue() {}
    public int intValue() {}
    public double doubleValue() {}
    public float floatValue() {}
    public long longValue() {}
    public static int compare(short x, short y) {}
    public int compareTo(Short anotherShort) {}
    public static String toString(short s) {}
    public String toString() {}
  }`,
  "Byte.java": `public final class Byte extends Number {
    public static final byte MAX_VALUE = 127;
    public static final byte MIN_VALUE = -128;
    public Byte(byte value) {}
    public Byte(String s) {}
    public static byte parseByte(String s) {}
    public static byte parseByte(String s, int radix) {}
    public static Byte valueOf(byte b) {}
    public static Byte valueOf(String s) {}
    public byte byteValue() {}
    public int intValue() {}
    public double doubleValue() {}
    public float floatValue() {}
    public long longValue() {}
    public static int compare(byte x, byte y) {}
    public int compareTo(Byte anotherByte) {}
    public static String toString(byte b) {}
    public String toString() {}
  }`,
  "Character.java": `public final class Character extends Object {
    public static final int MAX_RADIX = 36;
    public static final int MIN_RADIX = 2;
    public Character(char value) {}
    public char charValue() {}
    public static boolean isDigit(char ch) {}
    public static boolean isLetter(char ch) {}
    public static boolean isLetterOrDigit(char ch) {}
    public static boolean isUpperCase(char ch) {}
    public static boolean isLowerCase(char ch) {}
    public static boolean isWhitespace(char ch) {}
    public static boolean isSpaceChar(char ch) {}
    public static char toUpperCase(char ch) {}
    public static char toLowerCase(char ch) {}
    public static int digit(char ch, int radix) {}
    public static char forDigit(int digit, int radix) {}
    public static int compare(char x, char y) {}
    public int compareTo(Character anotherCharacter) {}
    public static String toString(char c) {}
    public String toString() {}
    public boolean equals(Object obj) {}
  }`,
  "Boolean.java": `public final class Boolean extends Object {
    public static final Boolean TRUE = null;
    public static final Boolean FALSE = null;
    public Boolean(boolean value) {}
    public Boolean(String s) {}
    public static boolean parseBoolean(String s) {}
    public static Boolean valueOf(boolean b) {}
    public static Boolean valueOf(String s) {}
    public boolean booleanValue() {}
    public static int compare(boolean x, boolean y) {}
    public int compareTo(Boolean b) {}
    public static String toString(boolean b) {}
    public String toString() {}
    public boolean equals(Object obj) {}
  }`,
  "Number.java": `public abstract class Number extends Object {
    public int intValue() {}
    public long longValue() {}
    public float floatValue() {}
    public double doubleValue() {}
    public byte byteValue() {}
    public short shortValue() {}
  }`,
  "StringTokenizer.java": `public class StringTokenizer extends Object {
    public StringTokenizer(String str) {}
    public StringTokenizer(String str, String delim) {}
    public boolean hasMoreTokens() {}
    public String nextToken() {}
    public int countTokens() {}
  }`,
  "Arrays.java": `public class Arrays extends Object {
    public static String toString(int[] a) {}
    public static String toString(double[] a) {}
    public static String toString(Object[] a) {}
    public static void sort(int[] a) {}
    public static void sort(double[] a) {}
    public static void sort(Object[] a) {}
    public static boolean equals(int[] a, int[] a2) {}
    public static boolean equals(double[] a, double[] a2) {}
    public static boolean equals(Object[] a, Object[] a2) {}
    public static void fill(int[] a, int val) {}
    public static void fill(double[] a, double val) {}
    public static int[] copyOf(int[] original, int newLength) {}
    public static double[] copyOf(double[] original, int newLength) {}
    public static java.util.List asList(Object... a) {}
    public static int binarySearch(int[] a, int key) {}
    public static int binarySearch(double[] a, double key) {}
  }`,
};
