// TeaVM's bundled compiler supports JSExport. Keep networking outside WASM.
export function orbitRooms(api) {
  if (!api.orbitRead) return;
  let room,
    generation = 0;
  const events = [];
  const text = (v) =>
    v == null ? "" : typeof v === "string" ? v : JSON.stringify(v);
  function emit(name, a = null, b = null, c = null) {
    if (events.length < 256)
      events.push([
        name === "state" && b == null
          ? 8
          : [
              "",
              "joined",
              "players",
              "state",
              "msg",
              "start",
              "finish",
              "closed",
            ].indexOf(name),
        text(a),
        text(b),
        text(c),
      ]);
  }
  async function open(options) {
    const current = ++generation;
    void room?.leave();
    room = undefined;
    try {
      const r = await self.Orbit.play(options);
      if (current !== generation) return void r.leave();
      room = r;
      const live =
        (fn) =>
        (...args) => {
          if (current === generation) fn(...args);
        };
      const players = () =>
        emit("players", r.host, r.players.map((p) => p.id).join(","));
      r.on("players", live(players));
      r.on(
        "state",
        live((k, v) => emit("state", k, v)),
      );
      r.on(
        "start",
        live((e) => emit("start", e.round, Math.round(e.elapsed))),
      );
      r.on(
        "finish",
        live((e) =>
          emit(
            "finish",
            Object.keys(e.places).find((k) => e.places[k] === 1),
            e.agreed,
          ),
        ),
      );
      r.on(
        "leave",
        live((reason) => emit("closed", reason)),
      );
      r.onMessage(
        "t",
        live((data, p) => {
          if (Array.isArray(data)) emit("msg", data[0], data[1], p?.id);
        }),
      );
      emit("joined", r.me, r.code);
      players();
      for (const [key, value] of Object.entries(r.state))
        emit("state", key, value);
    } catch (e) {
      if (current === generation) emit("closed", e.message);
    }
  }
  return {
    close() {
      generation++;
      void room?.leave();
    },
    frame() {
      for (const args of events.splice(0, 64)) {
        if (args[0] === 2) {
          const ids = args[2].split(",");
          api.orbitCount(ids.length);
          ids.forEach((id, i) => api.orbitPlayer(i, id));
        }
        api.orbitField(args[1]);
        api.orbitField(args[2]);
        api.orbitField(args[3]);
        api.orbitEvent(args[0]);
      }
      for (let i = 0; i < 32; i++) {
        const op = api.orbitRead(0);
        if (!op) break;
        const a = api.orbitRead(1),
          b = api.orbitRead(2);
        switch (op) {
          case "play":
          case "private":
            void open({
              mode: a,
              maxPlayers: Number(b),
              private: op === "private",
            });
            break;
          case "join":
            void open({ code: a });
            break;
          case "send":
            room?.send("t", [a, b]);
            break;
          case "set":
            room?.set(a, b);
            break;
          case "start":
            room?.start();
            break;
          case "finish":
            room?.finish(a ?? undefined);
            break;
          case "leave":
            void room?.leave();
            break;
        }
      }
    },
  };
}
