import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import rehypeBlogMedia from "./src/lib/rehype-blog-media.mjs";

const isFc2 = process.env.DEPLOY_TARGET === "fc2";

export default defineConfig({
  output: "static",
  compressHTML: true,
  experimental: {
    incrementalBuild: true
  },
  markdown: { processor: unified({ rehypePlugins: [rehypeBlogMedia] }) },
  site: isFc2 ? "https://ninjaaquarium.web.fc2.com" : "https://naturefigure2014.github.io",
  base: isFc2 ? "/test" : "/naturefigurespagetest"
});
