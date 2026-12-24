import { rspack } from "@rspack/core";

const isProduction = process.env.NODE_ENV === "production";

/** @type {import("@rspack/core").Configuration} */
const config = {
  entry: { main: "./src/index.js" },
  output: {
    path: "./dist",
    filename: "[name].[contenthash].js",
    publicPath: "/",
    assetModuleFilename: "assets/[name].[contenthash][ext]",
  },
  mode: isProduction ? "production" : "development",
  devtool: isProduction ? false : "cheap-module-source-map",
  module: {
    rules: [
      {
        test: /\.css$/i,
        type: "css/auto",
      },
      {
        test: /\.(?:js|mjs|jsx|ts|tsx)$/,
        exclude: [/node_modules/],
        loader: "builtin:swc-loader",
        options: {
          detectSyntax: "auto",
          jsc: { transform: { react: { runtime: "automatic" } } },
        },
      },
      {
        test: /\.(png|jpe?g|gif|svg|woff2?)$/i,
        type: "asset/resource",
      },
    ],
  },
  plugins: [new rspack.HtmlRspackPlugin({ template: "./src/index.html" })],
  optimization: {
    splitChunks: {
      chunks: "all",
    },
  },
};

export default config;
