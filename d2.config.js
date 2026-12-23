const config = {
    type: 'app',
    name: 'project-type-plugin',
    title: 'Project type plugin',
    pluginType: 'CAPTURE',
    entryPoints: {
        app: './src/App.tsx',
        plugin: './src/Plugin.jsx',
    },
}

module.exports = config
