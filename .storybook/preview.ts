import type { Preview } from "@storybook/react-vite";
import "../styles.css";
import "../stories/preview.css";

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    controls: { expanded: true },
    docs: { story: { inline: false, height: "640px" } },
  },
};

export default preview;
