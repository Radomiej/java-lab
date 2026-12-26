// The Lab worker calls the exports between frames. The editor uses no account.
public final class Orbit {
    private Orbit() {}
    public interface Listener {
        default void joined() {}
        default void players() {}
        default void message(String type, String data, String from) {}
        default void state(String key, String value) {}
        default void started(int round, int elapsedMillis) {}
        default void finished(String winner, boolean agreed) {}
        default void closed(String reason) {}
    }
    private static Listener listener;
    private static String me, host, code;
    private static boolean playing;
    private static String[] ids = new String[0];
    private static final java.util.Map<String,String> state = new java.util.HashMap<>();
    private static final java.util.ArrayList<String[]> queue = new java.util.ArrayList<>();
    private static void push(String op,String a,String b) {
        if (queue.size() < 128) queue.add(new String[]{op,a,b});
    }
    public static void play(String mode,int max,Listener cb) {
        listener=cb;
        push("play",mode,String.valueOf(max));
    }
    public static void playPrivate(String mode,int max,Listener cb) {
        listener=cb;
        push("private",mode,String.valueOf(max));
    }
    public static void join(String key,Listener cb) { listener=cb; push("join",key,""); }
    public static void send(String type,String data) { push("send",type,data); }
    public static void start() { push("start","",""); }
    public static void finish(String id) { push("finish",id,""); }
    public static void leave() { push("leave","",""); }
    public static void set(String key,String value) { push("set",key,value); }
    public static String get(String key) { return state.get(key); }
    public static String me() { return me; }
    public static String code() { return code; }
    public static boolean isPlaying() { return playing; }
    public static boolean isHost() { return me!=null && me.equals(host); }
    public static String[] players() { return ids.clone(); }
    static String read(int n) {
        if (queue.isEmpty()) return "";
        return (n==2 ? queue.remove(0) : queue.get(0))[n];
    }
    static void resizeRoster(int n) { ids=new String[n]; }
    static void player(int index,String id) { ids[index]=id; }
    static void event(int kind,String a,String b,String c) {
        if (listener==null) return;
        switch(kind) {
            case 1: state.clear(); me=a; code=b; listener.joined(); break;
            case 2: host=a; listener.players(); break;
            case 3: state.put(a,b); listener.state(a,b); break;
            case 4: listener.message(a,b,c); break;
            case 5: playing=true; listener.started(Integer.parseInt(a),Integer.parseInt(b)); break;
            case 6: playing=false; listener.finished(a,"true".equals(b)); break;
            case 7: playing=false; listener.closed(a); break;
            case 8: state.remove(a); listener.state(a,null); break;
        }
    }
}
