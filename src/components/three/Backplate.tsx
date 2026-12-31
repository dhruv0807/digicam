import { PlaybackPad } from "./Playback";
import { Contact } from "./Contact";
import { RoundedBox } from "@react-three/drei";
import { Ink } from "./Rear";
import { hardware } from "@/data/hardware";

const black = "#202127",
  silver = "#a7a7a4",
  chrome = "#e1e2e3",
  blue = "#13649b";
function Text({
  x,
  y,
  z,
  label,
  w,
  h = 0.09,
  color = black,
}: {
  x: number;
  y: number;
  z: number;
  label: string;
  w: number;
  h?: number;
  color?: string;
}) {
  return (
    <group position={[x, y, z]}>
      <Ink w={w} h={h} text={label} color={color} />
    </group>
  );
}
function Plate({
  x,
  y,
  w,
  h,
  d = 0.06,
  color = black,
  z = 0,
  r = 0.028,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  d?: number;
  color?: string;
  z?: number;
  r?: number;
}) {
  return (
    <RoundedBox
      castShadow
      receiveShadow
      position={[x, y, z]}
      args={[w, h, d]}
      radius={r}
      smoothness={3}
    >
      <meshStandardMaterial
        color={color}
        metalness={color === black ? 0.18 : 0.78}
        roughness={0.26}
      />
    </RoundedBox>
  );
}
function Disk({ r, z, c, h = 0.038 }: { r: number; z: number; c: string; h?: number }) {
  return (
    <mesh position-z={z} rotation-x={Math.PI / 2}>
      <cylinderGeometry args={[r, r + 0.009, h, 48]} />
      <meshStandardMaterial color={c} metalness={0.59} roughness={0.33} />
    </mesh>
  );
}
function Key({
  x,
  y,
  w = 0.19,
  h = 0.15,
  t = "",
  c = silver,
  round = false,
  ink,
  angle = 0,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  t?: string;
  c?: string;
  round?: boolean;
  ink?: string;
  angle?: number;
}) {
  return (
    <group position={[x, y, 0.014]} rotation-z={angle}>
      <Contact
        w={w + 0.015}
        h={round ? w + 0.015 : h + 0.015}
        r={round ? w * 0.5 : 0.04}
        z={-0.012}
        falloff={0.045}
      />
      {round ? (
        <>
          <Disk r={w / 2 + 0.016} z={0} c="#333337" />
          <Disk r={w / 2} z={0.03} c={c} h={0.06} />
          <mesh position-z={0.054}>
            <torusGeometry args={[w * 0.46, 0.007, 6, 36]} />
            <meshStandardMaterial color={chrome} metalness={0.82} />
          </mesh>
        </>
      ) : (
        <>
          <Plate x={0} y={0} w={w + 0.014} h={h + 0.014} color="#535154" />
          <Plate x={0} y={0} w={w} h={h} color={c} d={0.088} z={0.022} r={0.043} />
        </>
      )}
      {t && (
        <Text
          x={0}
          y={0}
          z={0.069}
          label={t}
          w={w * 0.84}
          h={Math.min(0.11, h * 0.76)}
          color={ink ?? (c === silver || c === chrome ? black : "white")}
        />
      )}
    </group>
  );
}
function Dial({
  x,
  y,
  r,
  marks,
  light = false,
}: {
  light?: boolean;
  x: number;
  y: number;
  r: number;
  marks: string[];
}) {
  return (
    <group position={[x, y, 0.04]}>
      <Disk r={r + 0.02} c="#555559" z={0} />
      <Disk r={r} z={0.048} c={silver} h={0.084} />
      {Array.from({ length: 42 }, (_, i) => (
        <group key={i} rotation-z={(i * Math.PI) / 21}>
          <mesh position={[0, r, 0.052]}>
            <boxGeometry args={[0.009, 0.014, 0.062]} />
            <meshStandardMaterial color="#858586" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}
      <Disk r={r - 0.023} c={light ? chrome : black} z={0.08} />
      {marks.map((m, i) => (
        <group key={i} rotation-z={(-i * 2 * Math.PI) / marks.length}>
          <Text
            label={m}
            x={0}
            y={r * 0.68}
            z={0.102}
            w={m.length > 1 ? r * 0.53 : r * 0.29}
            h={r * 0.32}
            color={light ? (i === 0 ? "#c11633" : black) : i === 0 ? "#65ffa0" : "white"}
          />
        </group>
      ))}
      <Disk r={r * 0.39} z={0.102} c="#45464b" />
      <Text label="▼" x={0} y={r + 0.048} z={0.03} w={0.1} color="#fa7339" />
    </group>
  );
}
function Pad({
  x,
  y,
  r = 0.32,
  center = "OK",
  kind = "disc",
  c = silver,
  labels = ["▲", "ϟ", "▼", "✿"],
}: {
  x: number;
  y: number;
  r?: number;
  center?: string;
  kind?: string;
  c?: string;
  labels?: string[];
}) {
  return (
    <group position={[x, y, 0.004]} scale={r / 0.32}>
      <PlaybackPad />
      <Contact w={0.66} h={0.66} r={0.33} falloff={0.065} />
      {kind !== "cross" && (
        <>
          <Disk z={0.015} r={0.326} c="#45444a" />
          <Disk z={0.038} r={0.309} c={kind === "split" ? black : c} />
          <mesh position-z={0.054}>
            <torusGeometry args={[0.302, 0.012, 10, 64]} />
            <meshStandardMaterial color={chrome} metalness={0.9} roughness={0.23} />
          </mesh>
        </>
      )}
      {labels.map((s, i) => {
        const a = (i * Math.PI) / 2;
        const u = 0.221 * Math.sin(a),
          v = 0.221 * Math.cos(a);
        return kind === "disc" ? (
          <Text
            key={i}
            x={u}
            y={v}
            label={s}
            w={0.112}
            h={0.119}
            z={0.06}
            color={c === black ? "white" : black}
          />
        ) : (
          <Key
            key={i}
            x={u}
            y={v}
            w={i % 2 ? 0.133 : 0.192}
            h={i % 2 ? 0.192 : 0.133}
            c={c}
            t={s}
          />
        );
      })}
      <Key x={0} y={0} round w={0.241} t={center} c={c === black ? silver : black} />
    </group>
  );
}
function Finder({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, 0.022]}>
      <Plate x={0} y={0} w={0.44} h={0.215} d={0.135} r={0.067} color="#34363a" />
      <Plate x={0} y={0} w={0.266} h={0.151} z={0.064} color="#0a0c12" />
      <mesh position-z={0.095} scale={[0.1, 0.055, 0.015]}>
        <sphereGeometry />
        <meshPhysicalMaterial color="#114651" roughness={0.12} clearcoat={1} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} position={[0.27, 0.04 - i * 0.08, 0.018]}>
          <sphereGeometry args={[0.024, 10, 6]} />
          <meshBasicMaterial color={i ? "#9d5424" : "#93ef8f"} />
        </mesh>
      ))}
    </group>
  );
}
function Grip({ x, y, w = 0.51, h = 0.26 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <group position={[x, y, 0]}>
      <Plate w={w} h={h} x={0} y={0} d={0.105} r={0.05} />
      {Array.from({ length: 5 }, (_, i) => (
        <Plate
          key={i}
          x={(i - 2) * w * 0.155}
          y={0}
          w={0.023}
          h={h * 0.66}
          d={0.02}
          z={0.054}
          color="#44454a"
        />
      ))}
    </group>
  );
}
function Speaker({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, 0.018]}>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} position={[((i % 4) - 1.5) * 0.063, (Math.floor(i / 4) - 1.5) * 0.063, 0]}>
          <circleGeometry args={[0.018, 12]} />
          <meshStandardMaterial color="#101013" />
        </mesh>
      ))}
    </group>
  );
}
function controls(brand: string) {
  switch (brand) {
    case "Sony":
      return (
        <>
          <Finder x={-1.04} y={0.735} />
          <Key x={1.048} y={0.683} w={0.756} h={0.225} t="W      T" />
          <Key x={0.735} y={0.37} round t="▣" />
          <Key x={1.135} y={0.328} t="MENU" w={0.293} />
          <Pad x={1.045} y={-0.155} kind="split" center="●" labels={["ϟ", "✿", "◷", "◀"]} />
          <Key x={1.021} y={-0.705} t="▦ / DEL" w={0.346} c={black} />
        </>
      );
    case "Nikon":
      return (
        <>
          <Finder x={-0.865} y={0.68} />
          <Key x={0.773} y={0.669} w={0.303} h={0.24} t="W" />
          <Key x={1.155} y={0.669} w={0.303} h={0.24} t="T" />
          <Speaker x={0.67} y={-0.66} />
          <Pad x={0.67} y={-0.075} r={0.371} labels={["ϟ", "►", "✿", "◷"]} />
          {["DEL", "MENU", "▶"].map((t, i) => (
            <Key
              key={t}
              x={-1.048 + 0.41 * i}
              y={-0.675}
              t={t}
              w={0.289}
              ink={i === 2 ? blue : black}
            />
          ))}
        </>
      );
    case "Fujifilm":
      return (
        <>
          <Dial
            light
            x={1.115}
            y={0.56}
            r={0.31}
            marks={["AUTO", "M", "SP1", "SP2", "▶", "N", "ϟ", "A"]}
          />
          <Key x={0.808} y={0.055} round t="▶" ink={blue} />
          <Key x={1.383} y={0.082} round t="F" c={black} />
          <Pad x={1.095} y={-0.29} r={0.304} center="MENU" labels={["☀", "ϟ", "◷", "✿"]} />
          <Key x={0.814} y={-0.715} t="DISP" w={0.279} />
          <Key x={1.34} y={-0.74} t="▣" w={0.228} />
        </>
      );
    case "Samsung":
      return (
        <>
          <Finder x={-0.644} y={0.674} />
          <Key x={1.043} y={0.688} w={0.649} h={0.21} t="W     T" c={black} />
          {["LCD", "+/−", "▶"].map((t, i) => (
            <Key key={t} x={-1.326} y={0.376 - i * 0.426} w={0.208} round t={t} />
          ))}
          <Speaker x={1.332} y={0.242} />
          <Dial x={0.474} y={0.421} r={0.249} marks={["A", "M", "SC", "▶", "N", "S"]} />
          <Pad x={0.86} y={-0.228} center="MENU" kind="split" labels={["♪", "◷", "✿", "ϟ"]} />
          <Key x={0.32} y={-0.637} t="DEL" w={0.284} />
        </>
      );
    case "Canon":
      return (
        <>
          <Finder x={-0.6} y={0.79} />
          <Text x={-1.27} y={0.75} z={0.028} label="Canon" w={0.51} h={0.148} />
          <Speaker x={0.93} y={0.72} />
          <Plate x={1.37} y={0.66} w={0.134} h={0.41} />
          <Key x={1.37} y={0.746} w={0.16} h={0.18} t="▶" ink={blue} />
          <Key x={0.85} y={0.277} t="+/−" round />
          <Key x={1.244} y={0.277} round t="▣" ink={blue} />
          <Pad x={1.05} y={-0.165} r={0.333} center="FUNC." labels={["ϟ", "▶", "MF", "✿"]} />
          {["DISP.", "MENU"].map((t, i) => (
            <group key={t}>
              <Key x={0.843 + i * 0.408} y={-0.64} round w={0.206} t="" />
              <Text x={0.843 + i * 0.408} y={-0.837} z={0.03} w={0.302} label={t} />
            </group>
          ))}
        </>
      );
    case "Olympus":
      return (
        <>
          <Key x={1.047} y={0.696} w={0.707} h={0.19} t="W     T" />
          <Speaker x={0.824} y={0.384} />
          <Dial light x={1.281} y={0.315} r={0.19} marks={["A", "▶", "SC", "M"]} />
          <Key x={0.752} y={0.122} t="QUICK" w={0.262} />
          <Pad x={1.054} y={-0.297} kind="disc" r={0.29} labels={["±", "ϟ", "◷", "✿"]} />
          <Key x={0.72} y={-0.706} t="DEL" w={0.232} />
          <Key x={1.217} y={-0.706} t="MENU" w={0.312} />
        </>
      );
    case "Panasonic":
      return (
        <>
          {Array.from({ length: 12 }, (_, i) => (
            <mesh
              key={i}
              position={[0.792 + (i % 3) * 0.069, 0.708 - Math.floor(i / 3) * 0.072, 0.011]}
            >
              <sphereGeometry args={[0.018, 12, 8]} />
              <meshStandardMaterial color={silver} metalness={0.7} roughness={0.4} />
            </mesh>
          ))}
          <Plate x={1.322} y={0.636} w={0.155} h={0.404} color={silver} />
          <Key x={1.322} y={0.712} w={0.169} h={0.17} t="▶" c={black} />
          <Text x={1.114} y={0.75} z={0.028} label="▣" w={0.11} />
          <Text x={1.114} y={0.518} z={0.028} label="▶" w={0.09} color={blue} />
          <Plate
            x={0.909}
            y={0.223}
            z={0.012}
            w={0.088}
            h={0.036}
            d={0.028}
            r={0.012}
            color="#65886f"
          />
          <Pad
            x={1.081}
            y={-0.158}
            r={0.332}
            kind="split"
            center="SET"
            labels={["±", "ϟ", "✿", "◷"]}
          />
          <Key x={0.868} y={-0.72} w={0.202} round t="DISP" />
          <Key x={1.275} y={-0.72} w={0.215} round t="Q.M" />
        </>
      );
    case "Casio":
      return (
        <>
          <Key x={1.06} y={0.708} w={0.672} t="W     T" />
          <Key x={0.899} y={0.197} w={0.318} t="▶" ink={blue} />
          <Key x={1.23} y={0.197} w={0.318} t="●" ink="#b92235" />
          <Pad x={1.086} y={-0.352} r={0.317} center="SET" labels={["DISP", "▶", "ϟ", "◀"]} />
          <Key x={0.65} y={-0.135} t="MENU" w={0.213} />
          <Key x={0.65} y={-0.576} t="BS" w={0.213} ink={blue} />
        </>
      );
    case "Kodak":
      return (
        <>
          <Finder x={-0.58} y={0.688} />
          <Key x={1.12} y={0.681} w={0.634} h={0.188} t="W     T" />
          <Key x={-1.104} y={0.35} round w={0.182} t="DEL" />
          <Key x={-1.104} y={-0.662} round w={0.19} c="#be1f15" t="" />
          <Text x={-1.104} y={-0.841} z={0.026} label="Share" w={0.28} />
          <Pad x={-1.104} y={-0.146} r={0.337} labels={["▲", "▶", "▼", "◀"]} />
          <Plate x={1.19} y={0.164} w={0.36} h={0.55} d={0.159} r={0.078} color={silver} />
          <Key x={1.164} y={-0.35} t="Menu" w={0.322} />
          <Key x={1.164} y={-0.719} t="Review" w={0.353} />
          <Key x={0.07} y={0.683} w={0.118} h={0.18} t="◷" />
          <Key x={0.476} y={0.683} w={0.118} h={0.18} t="ϟ" />
        </>
      );
  }
  return null;
}
export function Backplate({ brand, scene }: { brand: string; scene: string }) {
  const ref = hardware[brand]!;
  const sy = ((ref.mm[0] / ref.mm[1]) * 2) / 3.3;
  const size = Math.min(1.99, (ref.lcd * 20.32 * 3.3) / ref.mm[0]);
  const x =
    (
      {
        Nikon: -0.636,
        Kodak: 0.068,
        Canon: -0.404,
        Sony: -0.538,
        Fujifilm: -0.514,
        Samsung: -0.542,
        Panasonic: -0.48,
      } as Record<string, number>
    )[brand] ?? -0.516;
  const y = brand === "Nikon" ? -0.012 : brand === "Sony" ? -0.118 : ref.finder ? -0.158 : 0;
  const bezel = brand === "Nikon" || brand === "Kodak" ? 0.28 : 0.17;
  return (
    <>
      <group position={[x, y, 0]} scale-y={sy}>
        <Contact w={size + bezel + 0.036} h={size * 0.75 + 0.25} r={0.05} falloff={0.084} />
        <Plate
          x={0}
          y={0}
          w={size + bezel + 0.036}
          h={size * 0.75 + 0.25}
          d={0.106}
          r={0.05}
          color={brand === "Panasonic" ? black : silver}
        />
        <Plate
          x={0}
          y={0}
          w={size + bezel}
          h={size * 0.75 + 0.215}
          d={0.064}
          z={0.038}
          color="#101114"
        />
        <group position={[0, 0.024, 0.073]}>
          <Ink text="" scene={scene} w={size} h={size * 0.75} />
        </group>
        <Text
          x={0}
          y={-size * 0.375 - 0.039}
          z={0.074}
          label={
            brand === "Casio"
              ? "EXILIM"
              : brand === "Canon"
                ? ""
                : brand === "Kodak"
                  ? "EasyShare CX7430"
                  : brand.toUpperCase()
          }
          w={brand === "Kodak" ? 0.77 : 0.476}
          h={0.084}
          color="white"
        />
        <mesh position-z={0.078}>
          <planeGeometry args={[size + bezel - 0.035, size * 0.75 + 0.176]} />
          <meshPhysicalMaterial
            color="#111723"
            clearcoat={1}
            roughness={0.1}
            transparent
            opacity={0.056}
            depthWrite={false}
          />
        </mesh>
      </group>
      {brand === "Fujifilm" && (
        <Plate x={0} y={-0.026} z={-0.061} d={0.15} w={3.16} h={1.82} r={0.075} color="#292b30" />
      )}
      <group position-z={brand === "Fujifilm" ? 0.022 : 0}>{controls(brand)}</group>
    </>
  );
}
