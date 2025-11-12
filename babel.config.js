module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      [
        "module-resolver",
        {
          root: ["."],
          extensions: [".ts", ".tsx", ".js", ".jsx", ".json"],
          alias: {
            "@components": "./src/components",
            "@screens": "./src/screens",
            "@hooks": "./src/hooks",
            "@navigation": "./src/navigation",
            "@context": "./src/context",
            "@services": "./src/services",
            "@theme": "./src/theme",
            "@data": "./src/data",
            "@types": "./src/types",
            "@utils": "./src/utils"
          }
        }
      ],
      "react-native-reanimated/plugin"
    ]
  };
};

