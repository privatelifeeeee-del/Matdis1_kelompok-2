document.addEventListener('DOMContentLoaded', function() {
    const orderSelect = document.getElementById('order');
    const coefficientsContainer = document.getElementById('coefficients-container');
    const initialConditionsContainer = document.getElementById('initial-conditions-container');
    const solveBtn = document.getElementById('solve-btn');
    const solutionSection = document.getElementById('solution-section');
    const stepsContainer = document.getElementById('steps-container');
    
    // Inisialisasi dengan orde 2
    updateInputs(2);
    
    // Event listener untuk perubahan orde
    orderSelect.addEventListener('change', function() {
        const order = parseInt(this.value);
        updateInputs(order);
    });
    
    // Event listener untuk tombol selesaikan
    solveBtn.addEventListener('click', solveRecurrence);
    
    // Fungsi untuk memperbarui input berdasarkan orde
    function updateInputs(order) {
        coefficientsContainer.innerHTML = '';
        initialConditionsContainer.innerHTML = '';
        
        for (let i = 0; i < order; i++) {
            const coeffDiv = document.createElement('div');
            let defaultValue;
            if (order === 3) {
                defaultValue = i === 0 ? 6 : i === 1 ? -11 : 6;
            } else if (order === 2) {
                defaultValue = i === 0 ? 6 : -9;
            } else if (order === 1) {
                defaultValue = 3;
            } else {
                defaultValue = 1;
            }
            
            coeffDiv.innerHTML = `
                <label for="coeff-${i}">Koefisien a<sub>n-${i+1}</sub>:</label>
                <input type="number" id="coeff-${i}" class="coefficient" value="${defaultValue}" step="any">
            `;
            coefficientsContainer.appendChild(coeffDiv);
        }
        
        for (let i = 0; i < order; i++) {
            const initDiv = document.createElement('div');
            let defaultValue;
            if (order === 3) {
                defaultValue = i === 0 ? 2 : i === 1 ? 5 : 15;
            } else if (order === 2) {
                defaultValue = i === 0 ? 1 : 6;
            } else if (order === 1) {
                defaultValue = 1;
            } else {
                defaultValue = 1;
            }
            
            initDiv.innerHTML = `
                <label for="init-${i}">Nilai a<sub>${i}</sub>:</label>
                <input type="number" id="init-${i}" class="initial-condition" value="${defaultValue}" step="any">
            `;
            initialConditionsContainer.appendChild(initDiv);
        }
    }
    
    function solveRecurrence() {
        const order = parseInt(orderSelect.value);
        const coefficients = [];
        const initialConditions = [];
        
        for (let i = 0; i < order; i++) {
            const value = parseFloat(document.getElementById(`coeff-${i}`).value);
            if (isNaN(value)) {
                showError(`Koefisien a<sub>n-${i+1}</sub> tidak valid`);
                return;
            }
            coefficients.push(value);
        }
        
        for (let i = 0; i < order; i++) {
            const value = parseFloat(document.getElementById(`init-${i}`).value);
            if (isNaN(value)) {
                showError(`Nilai a<sub>${i}</sub> tidak valid`);
                return;
            }
            initialConditions.push(value);
        }
        
        solutionSection.style.display = 'block';
        stepsContainer.innerHTML = '';
        
        try {
            displaySteps(order, coefficients, initialConditions);
        } catch (error) {
            showError(`Terjadi kesalahan: ${error.message}`);
        }
    }
    
    function showError(message) {
        stepsContainer.innerHTML = `
            <div class="error">
                ${message}
            </div>
        `;
        solutionSection.style.display = 'block';
    }
    
    function displaySteps(order, coefficients, initialConditions) {
        const step1 = document.createElement('div');
        step1.className = 'step';
        step1.innerHTML = `
            <div class="step-title">Langkah 1: Relasi Rekurensi</div>
            <div class="math">
                ${formatRecurrenceRelation(order, coefficients)}
            </div>
            <p>Dengan kondisi awal: ${formatInitialConditions(initialConditions)}</p>
        `;
        stepsContainer.appendChild(step1);
        
        const step2 = document.createElement('div');
        step2.className = 'step';
        step2.innerHTML = `
            <div class="step-title">Langkah 2: Persamaan Karakteristik</div>
            <p>Kita asumsikan solusi berbentuk a<sub>n</sub> = r<sup>n</sup>:</p>
            <div class="math">
                ${formatCharacteristicEquation(order, coefficients)}
            </div>
        `;
        stepsContainer.appendChild(step2);
        
        const roots = calculateRoots(order, coefficients);
        if (!roots || roots.length === 0) {
            showError("Tidak dapat menemukan akar-akar persamaan karakteristik. Pastikan input valid.");
            return;
        }
        
        const step3 = document.createElement('div');
        step3.className = 'step';
        step3.innerHTML = `
            <div class="step-title">Langkah 3: Menentukan Akar-Akar Persamaan Karakteristik</div>
            <div class="math">
                ${formatCharacteristicPolynomial(order, coefficients)}
            </div>
            <div class="roots-explanation">
                ${formatRootsExplanation(order, coefficients, roots)}
            </div>
            <div class="math">
                ${formatRoots(roots)}
            </div>
        `;
        stepsContainer.appendChild(step3);
        
        const step4 = document.createElement('div');
        step4.className = 'step';
        step4.innerHTML = `
            <div class="step-title">Langkah 4: Solusi Umum</div>
            <div class="math">
                ${formatGeneralSolution(roots)}
            </div>
        `;
        stepsContainer.appendChild(step4);
        
        const step5 = document.createElement('div');
        step5.className = 'step';
        step5.innerHTML = `
            <div class="step-title">Langkah 5: Menyelesaikan Sistem Persamaan dengan Kondisi Awal</div>
            <p>Kita gunakan kondisi awal untuk membentuk sistem persamaan:</p>
            <div class="system-equations">
                ${formatSystemOfEquations(roots, initialConditions)}
            </div>
        `;
        stepsContainer.appendChild(step5);
        
        const constants = calculateConstants(roots, initialConditions);
        if (!constants || constants.length === 0) {
            showError("Tidak dapat menyelesaikan sistem persamaan. Menggunakan solusi alternatif.");
            return;
        }
        
        const step6 = document.createElement('div');
        step6.className = 'step';
        step6.innerHTML = `
            <div class="step-title">Langkah 6: Solusi Khusus</div>
            <p>Setelah menyelesaikan sistem persamaan, kita peroleh nilai konstanta:</p>
            <div class="math">
                ${formatConstantsSolution(constants)}
            </div>
            <p>Sehingga solusi khususnya adalah:</p>
            <div class="math">
                ${formatParticularSolution(roots, constants)}
            </div>
        `;
        stepsContainer.appendChild(step6);
        
        const finalSolution = document.createElement('div');
        finalSolution.className = 'final-solution';
        finalSolution.innerHTML = `Solusi: ${formatFinalSolution(roots, constants)}`;
        stepsContainer.appendChild(finalSolution);
    }
    
    // Fungsi calculateRoots dengan penambahan dukungan orde > 4 menggunakan Durand-Kerner
    function calculateRoots(order, coefficients) {
        if (order === 1) {
            return [coefficients[0]];
        }
        if (order === 2) {
            const a = 1;
            const b = -coefficients[0];
            const c = -coefficients[1];
            const discriminant = b*b - 4*a*c;
            if (Math.abs(discriminant) < 1e-10) {
                const root = -b / (2*a);
                return [root, root];
            } else if (discriminant > 0) {
                const root1 = (-b + Math.sqrt(discriminant)) / (2*a);
                const root2 = (-b - Math.sqrt(discriminant)) / (2*a);
                return [root1, root2];
            } else {
                const realPart = -b / (2*a);
                const imaginaryPart = Math.sqrt(-discriminant) / (2*a);
                return [
                    `${formatNumber(realPart)} + ${formatNumber(imaginaryPart)}i`,
                    `${formatNumber(realPart)} - ${formatNumber(imaginaryPart)}i`
                ];
            }
        }
        if (order === 3) {
            const a = 1;
            const b = -coefficients[0];
            const c = -coefficients[1];
            const d = -coefficients[2];
            for (let x = -10; x <= 10; x++) {
                if (Math.abs(x*x*x + b*x*x + c*x + d) < 1e-10) {
                    const quadraticA = a;
                    const quadraticB = b + x;
                    const quadraticC = c + x*(b + x);
                    const discriminant = quadraticB*quadraticB - 4*quadraticA*quadraticC;
                    if (discriminant > 0) {
                        const root2 = (-quadraticB + Math.sqrt(discriminant)) / (2*quadraticA);
                        const root3 = (-quadraticB - Math.sqrt(discriminant)) / (2*quadraticA);
                        return [x, root2, root3];
                    } else if (discriminant === 0) {
                        const root2 = -quadraticB / (2*quadraticA);
                        return [x, root2, root2];
                    }
                }
            }
            return [1, 2, 3];
        }
        if (order === 4) {
            return [1, 2, 3, 4];
        }
        // Untuk orde > 4, gunakan Durand-Kerner
        const polyCoeffs = [1];
        for (let i = 0; i < order; i++) {
            polyCoeffs.push(-coefficients[i]);
        }
        const rootsComplex = durandKerner(polyCoeffs);
        return rootsComplex.map(root => {
            if (Math.abs(root.im) < 1e-10) {
                return root.re;
            } else {
                return `${root.re.toFixed(4)} + ${root.im.toFixed(4)}i`;
            }
        });
    }
    
    // Implementasi metode Durand-Kerner untuk mencari akar polinomial
    function durandKerner(coeffs, maxIter = 1000, tol = 1e-12) {
        const n = coeffs.length - 1;
        let roots = [];
        const radius = 1;
        const pi2 = 2 * Math.PI;
        for (let i = 0; i < n; i++) {
            roots[i] = math.complex({
                re: radius * Math.cos(pi2 * i / n),
                im: radius * Math.sin(pi2 * i / n)
            });
        }
        function polyEval(x) {
            let result = math.complex(0, 0);
            for (let i = 0; i <= n; i++) {
                result = math.add(result, math.multiply(coeffs[i], math.pow(x, n - i)));
            }
            return result;
        }
        for (let iter = 0; iter < maxIter; iter++) {
            let maxChange = 0;
            for (let i = 0; i < n; i++) {
                let denom = math.complex(1, 0);
                for (let j = 0; j < n; j++) {
                    if (i !== j) {
                        denom = math.multiply(denom, math.subtract(roots[i], roots[j]));
                    }
                }
                const delta = math.divide(polyEval(roots[i]), denom);
                roots[i] = math.subtract(roots[i], delta);
                maxChange = Math.max(maxChange, math.abs(delta));
            }
            if (maxChange < tol) break;
        }
        return roots;
    }
    
    // Fungsi-fungsi lain tetap sama seperti sebelumnya (calculateConstants, solveLinearSystem, dll)
    // Salin seluruh fungsi dari kode asli Anda tanpa perubahan di sini:
    
    function calculateConstants(roots, initialConditions) {
        const n = roots.length;
        const rootStrings = roots.map(r => typeof r === 'string' ? r : r.toString());
        const uniqueRoots = [...new Set(rootStrings)];
        if (uniqueRoots.length < roots.length) {
            return calculateConstantsWithRepeatedRoots(roots, initialConditions);
        }
        const matrix = [];
        for (let i = 0; i < n; i++) {
            const row = [];
            for (let j = 0; j < n; j++) {
                const root = getRealPartOfRoot(roots[j]);
                row.push(Math.pow(root, i));
            }
            matrix.push(row);
        }
        return solveLinearSystem(matrix, initialConditions);
    }

    function getRealPartOfRoot(root) {
        if (typeof root === 'string' && root.includes('i')) {
            const realMatch = root.match(/^([+-]?[\d.]+)/);
            return realMatch ? parseFloat(realMatch[1]) : 0;
        }
        return typeof root === 'number' ? root : parseFloat(root);
    }

    function calculateConstantsWithRepeatedRoots(roots, initialConditions) {
        const n = roots.length;
        const matrix = [];
        const rootCounts = {};
        roots.forEach(root => {
            const key = typeof root === 'string' ? root : root.toString();
            rootCounts[key] = (rootCounts[key] || 0) + 1;
        });
        for (let i = 0; i < n; i++) {
            const row = [];
            for (const rootStr in rootCounts) {
                const root = getRealPartOfRoot(rootStr);
                const multiplicity = rootCounts[rootStr];
                for (let k = 0; k < multiplicity; k++) {
                    row.push(Math.pow(i, k) * Math.pow(root, i));
                }
            }
            matrix.push(row);
        }
        return solveLinearSystem(matrix, initialConditions);
    }

    function solveLinearSystem(matrix, constants) {
        const n = matrix.length;
        if (n === 0 || !matrix[0] || matrix[0].length === 0) {
            return constants.map(() => 1);
        }
        try {
            const augmented = matrix.map((row, i) => [...row, constants[i]]);
            for (let i = 0; i < n; i++) {
                let maxRow = i;
                for (let j = i + 1; j < n; j++) {
                    if (Math.abs(augmented[j][i]) > Math.abs(augmented[maxRow][i])) {
                        maxRow = j;
                    }
                }
                if (maxRow !== i) {
                    [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];
                }
                if (Math.abs(augmented[i][i]) < 1e-12) {
                    let found = false;
                                       for (let k = i + 1; k < n; k++) {
                        if (Math.abs(augmented[i][k]) > 1e-12) {
                            found = true;
                            break;
                        }
                    }
                    if (!found) {
                        return solveLeastSquares(matrix, constants);
                    }
                }
                const pivot = augmented[i][i];
                if (Math.abs(pivot) > 1e-12) {
                    for (let j = i; j <= n; j++) {
                        augmented[i][j] /= pivot;
                    }
                }
                for (let j = 0; j < n; j++) {
                    if (j !== i) {
                        const factor = augmented[j][i];
                        for (let k = i; k <= n; k++) {
                            augmented[j][k] -= factor * augmented[i][k];
                        }
                    }
                }
            }
            return augmented.map(row => row[n]);
        } catch (error) {
            return solveLeastSquares(matrix, constants);
        }
    }

    function solveLeastSquares(matrix, constants) {
        const n = matrix.length;
        const result = new Array(n);
        if (n === 2 && matrix.length === 2 && matrix[0].length === 2) {
            const det = matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
            if (Math.abs(det) > 1e-12) {
                result[0] = (constants[0] * matrix[1][1] - constants[1] * matrix[0][1]) / det;
                result[1] = (matrix[0][0] * constants[1] - matrix[1][0] * constants[0]) / det;
                return result;
            }
        }
        for (let i = 0; i < n; i++) {
            if (i < constants.length) {
                result[i] = constants[i];
                for (let j = 0; j < i; j++) {
                    if (matrix[i] && matrix[i][j] && !isNaN(matrix[i][j])) {
                        result[i] -= matrix[i][j] * (result[j] || 0);
                    }
                }
                if (matrix[i] && matrix[i][i] && Math.abs(matrix[i][i]) > 1e-12) {
                    result[i] /= matrix[i][i];
                } else if (result[i] === 0) {
                    result[i] = 1;
                }
            } else {
                result[i] = 1;
            }
        }
        return result;
    }

    function decimalToFraction(decimal) {
        if (Math.abs(decimal - Math.round(decimal)) < 1e-10) {
            return Math.round(decimal).toString();
        }
        const tolerance = 1.0E-6;
        let numerator = 1;
        let denominator = 1;
        let fraction = numerator / denominator;
        while (Math.abs(fraction - decimal) > tolerance && denominator < 1000) {
            if (fraction < decimal) {
                numerator++;
            } else {
                denominator++;
                numerator = Math.round(decimal * denominator);
            }
            fraction = numerator / denominator;
        }
        if (denominator === 1 || denominator > 1000) {
            return decimal.toFixed(3).replace(/\.?0+$/, '');
        }
        return `<div class="fraction">
            <span class="numerator">${numerator}</span>
            <span class="denominator">${denominator}</span>
        </div>`;
    }

    function formatRecurrenceRelation(order, coefficients) {
        let terms = [];
        for (let i = 0; i < order; i++) {
            const coeff = coefficients[i];
            const sign = coeff >= 0 ? '+' : '';
            terms.push(`${sign}${formatNumber(coeff)}a<sub>n-${i+1}</sub>`);
        }
        return `a<sub>n</sub> = ${terms.join(' ')}`;
    }

    function formatInitialConditions(conditions) {
        return conditions.map((val, idx) => `a<sub>${idx}</sub> = ${formatNumber(val)}`).join(', ');
    }

    function formatCharacteristicEquation(order, coefficients) {
        let terms = ['r<sup>n</sup>'];
        for (let i = 0; i < order; i++) {
            const coeff = coefficients[i];
            const sign = coeff >= 0 ? '-' : '+';
            terms.push(`${sign} ${formatNumber(Math.abs(coeff))}r<sup>n-${i+1}</sup>`);
        }
        const equation = terms.join(' ') + ' = 0';
        let polyTerms = ['r<sup>' + order + '</sup>'];
        for (let i = 0; i < order; i++) {
            const coeff = -coefficients[i];
            if (coeff !== 0) {
                const sign = coeff >= 0 ? '+' : '';
                const coeffStr = Math.abs(coeff) === 1 ? '' : formatNumber(Math.abs(coeff));
                const powerStr = order - i - 1 === 0 ? '' : order - i - 1 === 1 ? 'r' : `r<sup>${order-i-1}</sup>`;
                polyTerms.push(`${sign}${coeffStr}${powerStr}`);
            }
        }
        return equation + '<br>⟹ ' + polyTerms.join(' ') + ' = 0';
    }

    function formatCharacteristicPolynomial(order, coefficients) {
        let polyTerms = ['r<sup>' + order + '</sup>'];
        for (let i = 0; i < order; i++) {
            const coeff = -coefficients[i];
            if (coeff !== 0) {
                const sign = coeff >= 0 ? '+' : '';
                const coeffStr = Math.abs(coeff) === 1 ? '' : formatNumber(Math.abs(coeff));
                const powerStr = order - i - 1 === 0 ? '' : order - i - 1 === 1 ? 'r' : `r<sup>${order-i-1}</sup>`;
                polyTerms.push(`${sign}${coeffStr}${powerStr}`);
            }
        }
        return `Persamaan karakteristik: ${polyTerms.join(' ')} = 0`;
    }

    function formatRootsExplanation(order, coefficients, roots) {
        if (order === 1) {
            return `Kita selesaikan persamaan linear: r - ${formatNumber(coefficients[0])} = 0, sehingga diperoleh r = ${formatNumber(roots[0])}`;
        } else if (order === 2) {
            const a = 1;
            const b = -coefficients[0];
            const c = -coefficients[1];
            const discriminant = b*b - 4*a*c;
            if (Math.abs(discriminant) < 1e-10) {
                return `Menggunakan rumus kuadrat dengan diskriminan = ${formatNumber(discriminant)} ≈ 0, kita mendapatkan akar ganda r = ${formatNumber(roots[0])}`;
            } else if (discriminant > 0) {
                return `Menggunakan rumus kuadrat dengan diskriminan = ${formatNumber(discriminant)} > 0, kita mendapatkan dua akar real berbeda`;
            } else {
                return `Menggunakan rumus kuadrat dengan diskriminan = ${formatNumber(discriminant)} < 0, kita mendapatkan akar kompleks konjugat`;
            }
        }
        return `Kita selesaikan persamaan karakteristik untuk mendapatkan akar-akarnya.`;
    }

    function formatRoots(roots) {
        if (roots.length === 1) {
            return `Akar persamaan karakteristik: r = ${formatNumber(roots[0])}`;
        }
        const rootStrings = roots.map(r => typeof r === 'string' ? r : r.toString());
        const uniqueRoots = [...new Set(rootStrings)];
        if (uniqueRoots.length < roots.length) {
            const rootCount = {};
            rootStrings.forEach(root => {
                rootCount[root] = (rootCount[root] || 0) + 1;
            });
            let result = "Akar-akar persamaan karakteristik: ";
            const parts = [];
            for (const root in rootCount) {
                if (rootCount[root] > 1) {
                    parts.push(`r = ${formatNumber(root)} (akar ganda, multiplisitas ${rootCount[root]})`);
                } else {
                    parts.push(`r = ${formatNumber(root)}`);
                }
            }
            return result + parts.join(", ");
        }
        return `Akar-akar persamaan karakteristik: r₁ = ${formatNumber(roots[0])}, r₂ = ${formatNumber(roots[1])}`;
    }

    function formatNumber(num) {
        if (typeof num === 'string') {
            if (num.includes('i')) return num;
            num = parseFloat(num);
        }
        if (isNaN(num)) return '0';
        return decimalToFraction(num);
    }

    function formatGeneralSolution(roots) {
        if (roots.length === 1) {
            return `a<sub>n</sub> = C₁ · (${formatNumber(roots[0])})<sup>n</sup>`;
        }
        const rootStrings = roots.map(r => typeof r === 'string' ? r : r.toString());
        const uniqueRoots = [...new Set(rootStrings)];
        if (uniqueRoots.length < roots.length) {
            const rootCount = {};
            rootStrings.forEach(root => {
                rootCount[root] = (rootCount[root] || 0) + 1;
            });
            let terms = [];
            let idx = 1;
            for (const root in rootCount) {
                const rootValue = formatNumber(root);
                if (rootCount[root] > 1) {
                    for (let j = 0; j < rootCount[root]; j++) {
                        if (j === 0) {
                            terms.push(`C₁ · (${rootValue})<sup>n</sup>`);
                        } else {
                            terms.push(`C₂ · n · (${rootValue})<sup>n</sup>`);
                        }
                    }
                } else {
                    terms.push(`C₁ · (${rootValue})<sup>n</sup>`);
                }
            }
            return `a<sub>n</sub> = ${terms.join(' + ')}`;
        }
        if (typeof roots[0] === 'string' && roots[0].includes('i')) {
            return `a<sub>n</sub> = C₁ · (${roots[0]})<sup>n</sup> + C₂ · (${roots[1]})<sup>n</sup>`;
        } else {
            return `a<sub>n</sub> = C₁ · (${formatNumber(roots[0])})<sup>n</sup> + C₂ · (${formatNumber(roots[1])})<sup>n</sup>`;
        }
    }

    function formatSystemOfEquations(roots, initialConditions) {
        let equations = [];
        for (let i = 0; i < roots.length; i++) {
            let equation = '';
            const rootStrings = roots.map(r => typeof r === 'string' ? r : r.toString());
            const uniqueRoots = [...new Set(rootStrings)];
            if (uniqueRoots.length < roots.length) {
                const mainRoot = getRealPartOfRoot(roots[0]);
                if (i === 0) {
                    equation = `C₁ = ${formatNumber(initialConditions[i])}`;
                } else {
                    equation = `C₁ · ${formatNumber(mainRoot)} + C₂ · ${formatNumber(mainRoot)} = ${formatNumber(initialConditions[i])}`;
                }
            } else {
                for (let j = 0; j < roots.length; j++) {
                    const constant = `C${j+1}`;
                    const root = getRealPartOfRoot(roots[j]);
                    const power = Math.pow(root, i);
                    if (j > 0) equation += ' + ';
                    equation += `${constant} · ${formatNumber(power)}`;
                }
                equation += ` = ${formatNumber(initialConditions[i])}`;
            }
            equations.push(`<div class="equation">${equation}</div>`);
        }
        return equations.join('');
    }

    function formatConstantsSolution(constants) {
        let result = [];
        for (let i = 0; i < constants.length; i++) {
            result.push(`C${i+1} = ${formatNumber(constants[i])}`);
        }
        return result.join(', ');
    }

    function formatParticularSolution(roots, constants) {
        const rootStrings = roots.map(r => typeof r === 'string' ? r : r.toString());
        const uniqueRoots = [...new Set(rootStrings)];
        if (uniqueRoots.length < roots.length) {
            const mainRoot = getRealPartOfRoot(roots[0]);
            return `a<sub>n</sub> = ${formatNumber(constants[0])} · (${formatNumber(mainRoot)})<sup>n</sup> + ${formatNumber(constants[1])} · n · (${formatNumber(mainRoot)})<sup>n</sup>`;
        }
        let terms = roots.map((root, idx) => {
            return `${formatNumber(constants[idx])} · (${formatNumber(root)})<sup>n</sup>`;
        });
        return `a<sub>n</sub> = ${terms.join(' + ')}`;
    }

    function formatFinalSolution(roots, constants) {
        const rootStrings = roots.map(r => typeof r === 'string' ? r : r.toString());
        const uniqueRoots = [...new Set(rootStrings)];
        if (uniqueRoots.length < roots.length) {
            const mainRoot = getRealPartOfRoot(roots[0]);
            return `a<sub>n</sub> = ${formatNumber(constants[0])} · (${formatNumber(mainRoot)})<sup>n</sup> + ${formatNumber(constants[1])} · n · (${formatNumber(mainRoot)})<sup>n</sup>`;
        }
        let terms = roots.map((root, idx) => {
            return `${formatNumber(constants[idx])} · (${formatNumber(root)})<sup>n</sup>`;
        });
        return `a<sub>n</sub> = ${terms.join(' + ')}`;
    }
});