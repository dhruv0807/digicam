export type CameraStyle = "compact" | "slim" | "chunky" | "zoom" | "rounded";

export type CameraSpec = {
  id: string;
  brand: string;
  word: string;
  description: string;
  specs: { label: string; value: string }[];
  /** radial-gradient background for the section */
  bg: string;
  /** text tone for the section: light text on dark worlds */
  tone: "light" | "dark";
  accent: string;
  lcd: { tint: string; scene: string };
  body: {
    color: string;
    trim: string;
    metalness: number;
    roughness: number;
    style: CameraStyle;
  };
};

export const CAMERAS: CameraSpec[] = [
  {
    id: "sony",
    brand: "Sony",
    word: "CYBER-SHOT",
    description:
      "The DSC-W1 pairs a Carl Zeiss lens with a 2.5-inch screen. Turn it around to see how much of the back that screen takes up.",
    specs: [
      { label: "Year", value: "2004" },
      { label: "Sensor", value: "5.1 MP CCD" },
      { label: "Zoom", value: "3× Optical" },
      { label: "Display", value: '2.5"' },
      { label: "Memory", value: "Memory Stick" },
    ],
    bg: "radial-gradient(circle at 50% 45%, #F5F5F5 0%, #C7CCD1 45%, #25292D 100%)",
    tone: "dark",
    accent: "#2b6ea8",
    lcd: { tint: "#9fd6ff", scene: "beach" },
    body: { color: "#c6c8c9", trim: "#6d7379", metalness: 0.95, roughness: 0.26, style: "compact" },
  },
  {
    id: "nikon",
    brand: "Nikon",
    word: "COOLPIX",
    description:
      "The A100’s silver lens ring almost touches the bottom edge. A 5× Nikkor zoom folds into a body just under 20 mm thick.",
    specs: [
      { label: "Year", value: "2016" },
      { label: "Sensor", value: "20.1 MP CCD" },
      { label: "Zoom", value: "5× Optical" },
      { label: "Display", value: '2.7"' },
      { label: "Memory", value: "SDXC" },
    ],
    bg: "radial-gradient(circle at 50% 45%, #263426 0%, #111811 50%, #050605 100%)",
    tone: "light",
    accent: "#7ee08a",
    lcd: { tint: "#8ef0a0", scene: "party" },
    body: { color: "#a50922", trim: "#bfc1c4", metalness: 0.54, roughness: 0.28, style: "slim" },
  },
  {
    id: "fuji",
    brand: "Fujifilm",
    word: "FINEPIX",
    description:
      "Look for the small gold badge beside the lens. It marks the 8.3-megapixel Super CCD inside the F40fd.",
    specs: [
      { label: "Year", value: "2007" },
      { label: "Sensor", value: "8.3 MP CCD" },
      { label: "Zoom", value: "3× Optical" },
      { label: "Display", value: '2.5"' },
      { label: "Memory", value: "xD / SD" },
    ],
    bg: "radial-gradient(circle at 50% 45%, #E8F0DD 0%, #9EB58B 45%, #32472F 100%)",
    tone: "dark",
    accent: "#2f6b3b",
    lcd: { tint: "#cdf0b8", scene: "school" },
    body: { color: "#d1d2cd", trim: "#8d9a7d", metalness: 0.5, roughness: 0.45, style: "rounded" },
  },
  {
    id: "samsung",
    brand: "Samsung",
    word: "ST72",
    description:
      "The ST72 pairs a wide 25 mm equivalent lens with a three-inch screen. Switch from navy to see the black lens barrel turn silver.",
    specs: [
      { label: "Year", value: "2013" },
      { label: "Sensor", value: "16.2 MP CCD" },
      { label: "Zoom", value: "5× Optical" },
      { label: "Display", value: '3"' },
      { label: "Memory", value: "microSDHC" },
    ],
    bg: "radial-gradient(circle at 50% 45%, #D9F5FF 0%, #5FB9D8 45%, #092F43 100%)",
    tone: "dark",
    accent: "#0d6c93",
    lcd: { tint: "#a6e9ff", scene: "city" },
    body: { color: "#202b42", trim: "#bfc1c4", metalness: 0.49, roughness: 0.33, style: "slim" },
  },
  {
    id: "canon",
    brand: "Canon",
    word: "POWERSHOT",
    description:
      "The PowerShot A2300 tucks its flash into the top right corner, just above the polished rings of its 5× zoom.",
    specs: [
      { label: "Year", value: "2012" },
      { label: "Sensor", value: "16 MP CCD" },
      { label: "Zoom", value: "5× Optical" },
      { label: "Display", value: '2.7"' },
      { label: "Memory", value: "SDXC" },
    ],
    bg: "radial-gradient(circle at 50% 45%, #FFF5F2 0%, #F0B3A9 45%, #681D19 100%)",
    tone: "dark",
    accent: "#a52a1f",
    lcd: { tint: "#ffd0c4", scene: "holiday" },
    body: { color: "#c50959", trim: "#bfc1c4", metalness: 0.54, roughness: 0.31, style: "slim" },
  },
  {
    id: "olympus",
    brand: "Olympus",
    word: "STYLUS",
    description:
      "The Stylus 500 has rounded corners and a compact 3× lens. On the back, a 2.5-inch LCD doubles as the viewfinder.",
    specs: [
      { label: "Year", value: "2005" },
      { label: "Sensor", value: "5 MP CCD" },
      { label: "Zoom", value: "3× Optical" },
      { label: "Display", value: '2.5"' },
      { label: "Memory", value: "xD-Picture" },
    ],
    bg: "radial-gradient(circle at 50% 45%, #E8F5FA 0%, #8FC3D3 45%, #1C4654 100%)",
    tone: "dark",
    accent: "#1f6b85",
    lcd: { tint: "#bfe8f5", scene: "roadtrip" },
    body: { color: "#a94437", trim: "#3f4a50", metalness: 1, roughness: 0.22, style: "rounded" },
  },
  {
    id: "lumix",
    brand: "Panasonic",
    word: "LUMIX",
    description:
      "The TZ5 fits a 10× Leica zoom into a body just over 10 cm wide. Flip it over for the largest display in this collection.",
    specs: [
      { label: "Year", value: "2008" },
      { label: "Sensor", value: "9.1 MP CCD" },
      { label: "Zoom", value: "10× Optical" },
      { label: "Display", value: '3.0"' },
      { label: "Memory", value: "SD Card" },
    ],
    bg: "radial-gradient(circle at 50% 45%, #252A2E 0%, #11151A 50%, #020303 100%)",
    tone: "light",
    accent: "#4aa8ff",
    lcd: { tint: "#9ec9ff", scene: "sunset" },
    body: { color: "#202327", trim: "#2f6fb0", metalness: 0.6, roughness: 0.4, style: "zoom" },
  },
  {
    id: "casio",
    brand: "Casio",
    word: "EXILIM",
    description:
      "At 19.8 mm deep, the EX-Z60 is the slimmest camera here. Rotate it sideways to see the profile.",
    specs: [
      { label: "Year", value: "2006" },
      { label: "Sensor", value: "6 MP CCD" },
      { label: "Zoom", value: "3× Optical" },
      { label: "Display", value: '2.5"' },
      { label: "Memory", value: "SD Card" },
    ],
    bg: "radial-gradient(circle at 50% 45%, #FFE7F1 0%, #EBAAC6 45%, #713A57 100%)",
    tone: "dark",
    accent: "#b1416f",
    lcd: { tint: "#ffc9df", scene: "friends" },
    body: { color: "#bbbab5", trim: "#8c5f72", metalness: 0.95, roughness: 0.2, style: "slim" },
  },
  {
    id: "kodak",
    brand: "Kodak",
    word: "PIXPRO",
    description:
      "The FZ55 brings Kodak’s split K back to the front. On the reverse, the W/T rocker sits just above the playback button.",
    specs: [
      { label: "Year", value: "2022" },
      { label: "Sensor", value: "16 MP CMOS" },
      { label: "Zoom", value: "5× Optical" },
      { label: "Display", value: '2.7"' },
      { label: "Memory", value: "SDXC" },
    ],
    bg: "radial-gradient(circle at 50% 45%, #FFF1B8 0%, #E6B52C 45%, #8C280F 100%)",
    tone: "dark",
    accent: "#9c3312",
    lcd: { tint: "#ffe9a8", scene: "birthday" },
    body: { color: "#135ba7", trim: "#bfc1c4", metalness: 0.32, roughness: 0.31, style: "slim" },
  },
];

export const COLOR_VARIANTS = [
  {
    name: "Silver",
    color: "#c9ced3",
    trim: "#6d7379",
    metalness: 0.95,
    roughness: 0.25,
    accent: "#5b6b7a",
  },
  {
    name: "Black",
    color: "#1b1d1e",
    trim: "#8f979d",
    metalness: 0.6,
    roughness: 0.4,
    accent: "#3b4148",
  },
  {
    name: "Pink",
    color: "#e8aec6",
    trim: "#8c5f72",
    metalness: 0.9,
    roughness: 0.22,
    accent: "#b1416f",
  },
  {
    name: "Blue",
    color: "#7fb4d8",
    trim: "#2c4b63",
    metalness: 0.9,
    roughness: 0.25,
    accent: "#1f6b95",
  },
  {
    name: "Champagne",
    color: "#e2d2b0",
    trim: "#8a7a5c",
    metalness: 0.85,
    roughness: 0.3,
    accent: "#8a6b33",
  },
  {
    name: "White",
    color: "#f0f1f2",
    trim: "#a8adb2",
    metalness: 0.4,
    roughness: 0.45,
    accent: "#6b7278",
  },
  {
    name: "Red",
    color: "#b8352c",
    trim: "#5d1b16",
    metalness: 0.8,
    roughness: 0.3,
    accent: "#8c241c",
  },
  {
    name: "Green",
    color: "#7fae7a",
    trim: "#3a5638",
    metalness: 0.7,
    roughness: 0.35,
    accent: "#33552f",
  },
];
