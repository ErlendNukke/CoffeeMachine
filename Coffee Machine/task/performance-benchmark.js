const fs = require('fs');
const { performance } = require('perf_hooks');

// Performance measurement utilities
class PerformanceBenchmark {
    constructor() {
        this.results = {};
    }

    measureFileSize(filePath) {
        try {
            const stats = fs.statSync(filePath);
            return stats.size;
        } catch (error) {
            return 0;
        }
    }

    measureLoadTime(filePath) {
        const start = performance.now();
        try {
            // Simulate module loading (without executing interactive parts)
            const code = fs.readFileSync(filePath, 'utf8');
            // Parse and validate syntax
            new Function(code.replace(/require\('sync-input'\)/g, '(() => () => "mock")()'));
            const end = performance.now();
            return end - start;
        } catch (error) {
            return -1;
        }
    }

    measureMemoryUsage(callback) {
        const memBefore = process.memoryUsage();
        callback();
        const memAfter = process.memoryUsage();
        
        return {
            heapUsed: memAfter.heapUsed - memBefore.heapUsed,
            heapTotal: memAfter.heapTotal - memBefore.heapTotal,
            external: memAfter.external - memBefore.external
        };
    }

    analyzeComplexity(filePath) {
        try {
            const code = fs.readFileSync(filePath, 'utf8');
            
            return {
                characters: code.length,
                lines: code.split('\n').length,
                functions: (code.match(/function|=>/g) || []).length,
                variables: (code.match(/let |const |var /g) || []).length,
                loops: (code.match(/while|for/g) || []).length,
                conditionals: (code.match(/if |switch/g) || []).length,
                objects: (code.match(/\{/g) || []).length,
                arrays: (code.match(/\[/g) || []).length
            };
        } catch (error) {
            return null;
        }
    }

    benchmark(name, filePath) {
        console.log(`\n🔍 Benchmarking: ${name}`);
        console.log('━'.repeat(50));
        
        const fileSize = this.measureFileSize(filePath);
        const loadTime = this.measureLoadTime(filePath);
        const complexity = this.analyzeComplexity(filePath);
        
        const result = {
            name,
            filePath,
            fileSize,
            loadTime,
            complexity
        };
        
        this.results[name] = result;
        
        console.log(`📁 File Size: ${fileSize} bytes`);
        console.log(`⚡ Load Time: ${loadTime.toFixed(3)} ms`);
        
        if (complexity) {
            console.log(`📊 Code Metrics:`);
            console.log(`   Lines: ${complexity.lines}`);
            console.log(`   Characters: ${complexity.characters}`);
            console.log(`   Functions: ${complexity.functions}`);
            console.log(`   Variables: ${complexity.variables}`);
            console.log(`   Loops: ${complexity.loops}`);
            console.log(`   Conditionals: ${complexity.conditionals}`);
        }
        
        return result;
    }

    compare(baseline, optimized) {
        console.log('\n🏁 Performance Comparison');
        console.log('━'.repeat(50));
        
        const sizeDiff = baseline.fileSize - optimized.fileSize;
        const sizePercent = ((sizeDiff / baseline.fileSize) * 100).toFixed(1);
        
        const loadDiff = baseline.loadTime - optimized.loadTime;
        const loadPercent = ((loadDiff / baseline.loadTime) * 100).toFixed(1);
        
        console.log(`📁 Bundle Size:`);
        console.log(`   Original: ${baseline.fileSize} bytes`);
        console.log(`   Optimized: ${optimized.fileSize} bytes`);
        console.log(`   Reduction: ${sizeDiff} bytes (${sizePercent}%)`);
        
        console.log(`\n⚡ Load Time:`);
        console.log(`   Original: ${baseline.loadTime.toFixed(3)} ms`);
        console.log(`   Optimized: ${optimized.loadTime.toFixed(3)} ms`);
        console.log(`   Improvement: ${loadDiff.toFixed(3)} ms (${loadPercent}%)`);
        
        if (baseline.complexity && optimized.complexity) {
            console.log(`\n📊 Code Complexity:`);
            console.log(`   Lines: ${baseline.complexity.lines} → ${optimized.complexity.lines} (${((baseline.complexity.lines - optimized.complexity.lines) / baseline.complexity.lines * 100).toFixed(1)}%)`);
            console.log(`   Characters: ${baseline.complexity.characters} → ${optimized.complexity.characters} (${((baseline.complexity.characters - optimized.complexity.characters) / baseline.complexity.characters * 100).toFixed(1)}%)`);
            console.log(`   Functions: ${baseline.complexity.functions} → ${optimized.complexity.functions}`);
        }
    }

    generateReport() {
        console.log('\n📋 Performance Analysis Report');
        console.log('━'.repeat(50));
        
        const timestamp = new Date().toISOString();
        let report = `# Coffee Machine Performance Analysis Report\n\n`;
        report += `Generated: ${timestamp}\n\n`;
        
        Object.values(this.results).forEach(result => {
            report += `## ${result.name}\n\n`;
            report += `- **File Size**: ${result.fileSize} bytes\n`;
            report += `- **Load Time**: ${result.loadTime.toFixed(3)} ms\n`;
            
            if (result.complexity) {
                report += `- **Lines of Code**: ${result.complexity.lines}\n`;
                report += `- **Functions**: ${result.complexity.functions}\n`;
                report += `- **Variables**: ${result.complexity.variables}\n`;
                report += `- **Cyclomatic Complexity**: ${result.complexity.loops + result.complexity.conditionals}\n`;
            }
            report += '\n';
        });
        
        // Add optimization recommendations
        report += `## Optimization Recommendations\n\n`;
        report += `1. **Bundle Size**: Use minification and tree-shaking\n`;
        report += `2. **Memory Usage**: Implement object pooling for frequently created objects\n`;
        report += `3. **Load Time**: Consider lazy loading for non-critical features\n`;
        report += `4. **Runtime Performance**: Cache frequently accessed data\n`;
        report += `5. **I/O Operations**: Batch input/output operations when possible\n\n`;
        
        return report;
    }
}

// Run benchmarks
const benchmark = new PerformanceBenchmark();

console.log('🚀 Coffee Machine Performance Analysis');
console.log('═'.repeat(50));

// Benchmark original version
const original = benchmark.benchmark('Original', 'main.js');

// Benchmark optimized version
const optimized = benchmark.benchmark('Optimized', 'main-optimized.js');

// Benchmark minified version
const minified = benchmark.benchmark('Minified', 'main-minified.js');

// Benchmark I/O optimized version
const ioOptimized = benchmark.benchmark('I/O Optimized', 'main-io-optimized.js');

// Compare results
benchmark.compare(original, optimized);
console.log('\n' + '─'.repeat(50));
benchmark.compare(original, minified);
console.log('\n' + '─'.repeat(50));
benchmark.compare(original, ioOptimized);

// Generate and save report
const report = benchmark.generateReport();
fs.writeFileSync('performance-report.md', report);

console.log('\n✅ Performance analysis complete!');
console.log('📄 Detailed report saved to: performance-report.md');

module.exports = PerformanceBenchmark;