export default function manifest() {
  return {
    name: "SkillBridge Digital Services",
    short_name: "SkillBridge",
    start_url: "/",
    display: "standalone",
    background_color: "#F1F5F3",
    theme_color: "#0F4C3A",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
