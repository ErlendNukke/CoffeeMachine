const path = require('path');
const TerserPlugin = require('terser-webpack-plugin');

module.exports = {
    mode: 'production',
    entry: {
        main: './main.js',
        optimized: './main-optimized.js',
        minified: './main-minified.js',
        ioOptimized: './main-io-optimized.js'
    },
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: '[name].bundle.js',
        clean: true
    },
    optimization: {
        minimize: true,
        minimizer: [
            new TerserPlugin({
                terserOptions: {
                    compress: {
                        drop_console: false, // Keep console.log for coffee machine output
                        drop_debugger: true,
                        pure_funcs: ['console.debug'],
                        passes: 2
                    },
                    mangle: {
                        reserved: ['input', 'console'] // Preserve critical function names
                    },
                    format: {
                        comments: false
                    }
                },
                extractComments: false
            })
        ],
        usedExports: true,
        sideEffects: false
    },
    resolve: {
        extensions: ['.js'],
        fallback: {
            // Handle Node.js modules if needed
            "fs": false,
            "path": false
        }
    },
    target: 'node',
    externals: {
        'sync-input': 'commonjs sync-input'
    },
    module: {
        rules: [
            {
                test: /\.js$/,
                exclude: /node_modules/,
                use: {
                    loader: 'babel-loader',
                    options: {
                        presets: [
                            ['@babel/preset-env', {
                                targets: {
                                    node: '14'
                                },
                                modules: false
                            }]
                        ],
                        plugins: [
                            '@babel/plugin-transform-runtime'
                        ]
                    }
                }
            }
        ]
    },
    stats: {
        assets: true,
        chunks: true,
        modules: false,
        colors: true,
        performance: true
    }
};