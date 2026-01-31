/* ========================================
   Quality of Life Tracker - Engine
   ======================================== */

let currentStep = 1;
const totalSteps = 8;

// ---- Navigation ----

function changeStep(direction) {
    const newStep = currentStep + direction;
    if (newStep < 1 || newStep > totalSteps) return;

    if (direction === 1 && !validateStep(currentStep)) return;

    document.getElementById(`step${currentStep}`).classList.remove('active');
    currentStep = newStep;
    document.getElementById(`step${currentStep}`).classList.add('active');

    updateProgress();
    updateButtons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgress() {
    const pct = (currentStep / totalSteps) * 100;
    document.getElementById('progressBar').style.setProperty('--progress', pct + '%');

    document.querySelectorAll('.progress-steps .step').forEach(s => {
        const stepNum = parseInt(s.dataset.step);
        s.classList.remove('active', 'completed');
        if (stepNum === currentStep) s.classList.add('active');
        else if (stepNum < currentStep) s.classList.add('completed');
    });
}

function updateButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');

    prevBtn.style.display = currentStep === 1 ? 'none' : 'inline-block';

    if (currentStep === totalSteps) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'none';
        prevBtn.style.display = 'none';
    } else if (currentStep === totalSteps - 1) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'inline-block';
    } else {
        nextBtn.style.display = 'inline-block';
        submitBtn.style.display = 'none';
    }
}

// ---- Validation ----

function validateStep(step) {
    let valid = true;
    const section = document.getElementById(`step${step}`);

    // Validate required inputs
    section.querySelectorAll('input[required], select[required]').forEach(input => {
        const group = input.closest('.form-group');
        if (group) {
            if (!input.value) {
                group.classList.add('error');
                valid = false;
            } else {
                group.classList.remove('error');
            }
        }
    });

    // Validate radio groups
    const radioGroups = new Set();
    section.querySelectorAll('input[type="radio"][required]').forEach(r => radioGroups.add(r.name));

    radioGroups.forEach(name => {
        const checked = section.querySelector(`input[name="${name}"]:checked`);
        const container = section.querySelector(`input[name="${name}"]`).closest('.q-item');
        if (!checked) {
            if (container) container.classList.add('error');
            valid = false;
        } else {
            if (container) container.classList.remove('error');
        }
    });

    return valid;
}

// ---- Score Calculation ----

function getRadioValue(name) {
    const el = document.querySelector(`input[name="${name}"]:checked`);
    return el ? parseInt(el.value) : 0;
}

function calculateResults() {
    if (!validateStep(currentStep)) return;

    // Gather demographic data
    const birthDate = document.getElementById('birthDate').value;
    const gender = document.getElementById('gender').value;
    const country = document.getElementById('country').value;

    const age = calculateAge(birthDate);

    // Calculate category scores (lower raw = better for most, except hard work)
    const physicalRaw = sumRadios('ph', 8);    // max 16
    const mentalRaw = sumRadios('mh', 8);      // max 24
    const envRaw = sumRadios('env', 6);        // max 18
    const careerRaw = sumRadios('ci', 6);      // max 18
    const relRaw = sumRadios('rel', 6);        // max 18
    const hardWorkRaw = sumRadios('hw', 6);    // max 18 (higher = more effort)

    // Convert to 0-100 scores (higher = better quality)
    const physicalScore = Math.round((1 - physicalRaw / 16) * 100);
    const mentalScore = Math.round((1 - mentalRaw / 24) * 100);
    const envScore = Math.round((1 - envRaw / 18) * 100);
    const careerScore = Math.round((1 - careerRaw / 18) * 100);
    const relScore = Math.round((1 - relRaw / 18) * 100);
    const hardWorkScore = Math.round((hardWorkRaw / 18) * 100);

    // Quality of life categories (excluding hard work which measures effort)
    const qualityScores = { physicalScore, mentalScore, envScore, careerScore, relScore };

    // Weighted overall score
    const weights = { physical: 0.20, mental: 0.25, env: 0.15, career: 0.20, rel: 0.20 };
    const overallScore = Math.round(
        physicalScore * weights.physical +
        mentalScore * weights.mental +
        envScore * weights.env +
        careerScore * weights.career +
        relScore * weights.rel
    );

    // Context adjustment based on country
    const countryBonus = { 'high': 0, 'upper-mid': -3, 'lower-mid': -6, 'low': -10 };
    const contextPenalty = countryBonus[country] || 0;

    // Effort score (how hard they work)
    const effortPct = hardWorkScore;

    // Calculate potential score (where they should be based on effort)
    const potentialScore = calculatePotential(hardWorkScore, age, country);

    // Luck gap
    const luckGap = potentialScore - overallScore;

    // Build results
    const results = {
        age, gender, country,
        scores: {
            physical: physicalScore,
            mental: mentalScore,
            environment: envScore,
            career: careerScore,
            relationships: relScore,
            hardWork: hardWorkScore
        },
        overallScore,
        effortPct,
        potentialScore,
        luckGap,
        contextPenalty
    };

    renderResults(results);

    // Navigate to results step
    document.getElementById(`step${currentStep}`).classList.remove('active');
    currentStep = totalSteps;
    document.getElementById(`step${currentStep}`).classList.add('active');
    updateProgress();
    updateButtons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function sumRadios(prefix, count) {
    let sum = 0;
    for (let i = 1; i <= count; i++) {
        sum += getRadioValue(prefix + i);
    }
    return sum;
}

function calculateAge(dateStr) {
    const birth = new Date(dateStr);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
}

function calculatePotential(effortScore, age, country) {
    // Base potential from effort
    let potential = Math.min(95, effortScore * 0.85 + 20);

    // Age factor: young people have more potential, older have more wisdom-adjusted
    if (age < 25) potential += 5;
    else if (age > 55) potential -= 5;

    // Country context: harder to achieve in lower-income countries
    const countryFactor = { 'high': 5, 'upper-mid': 0, 'lower-mid': -8, 'low': -15 };
    potential += (countryFactor[country] || 0);

    return Math.max(20, Math.min(98, Math.round(potential)));
}

// ---- Render Results ----

function renderResults(r) {
    const container = document.getElementById('resultsContainer');
    const tier = getScoreTier(r.overallScore);
    const scoreColor = getScoreColor(r.overallScore);

    container.innerHTML = `
        <div class="results-header">
            <h2>Your Quality of Life Report</h2>
            <p>${r.age} years old | ${formatGender(r.gender)} | ${formatCountry(r.country)}</p>
        </div>

        <!-- Overall Score -->
        <div class="score-circle-container">
            <div class="score-circle" style="--score-deg: ${(r.overallScore / 100) * 360}deg; --score-color: ${scoreColor};">
                <div class="score-circle-inner">
                    <span class="score-value" style="color: ${scoreColor};">${r.overallScore}</span>
                    <span class="score-label">out of 100</span>
                </div>
            </div>
        </div>

        <div class="score-tier" style="background: ${scoreColor}15; color: ${scoreColor};">
            ${tier.label}
        </div>

        <!-- Category Breakdown -->
        <div class="category-breakdown">
            <h3>Category Breakdown</h3>
            ${renderCategoryBar('Physical Health', r.scores.physical)}
            ${renderCategoryBar('Mental Health', r.scores.mental)}
            ${renderCategoryBar('Living Environment', r.scores.environment)}
            ${renderCategoryBar('Career & Income', r.scores.career)}
            ${renderCategoryBar('Relationships', r.scores.relationships)}
        </div>

        <!-- Effort vs Outcome -->
        <div class="effort-vs-outcome">
            <h3>Effort vs. Outcome Analysis</h3>
            <div class="evo-bars">
                <div class="evo-item">
                    <div class="evo-label">
                        <span>Your Effort & Hard Work</span>
                        <span>${r.effortPct}%</span>
                    </div>
                    <div class="evo-bar">
                        <div class="evo-bar-fill" style="width: ${r.effortPct}%; background: var(--primary);">
                            ${r.effortPct > 15 ? r.effortPct + '%' : ''}
                        </div>
                    </div>
                </div>
                <div class="evo-item">
                    <div class="evo-label">
                        <span>Your Life Quality Outcome</span>
                        <span>${r.overallScore}%</span>
                    </div>
                    <div class="evo-bar">
                        <div class="evo-bar-fill" style="width: ${r.overallScore}%; background: ${scoreColor};">
                            ${r.overallScore > 15 ? r.overallScore + '%' : ''}
                        </div>
                    </div>
                </div>
            </div>
            ${renderLuckMessage(r.effortPct, r.overallScore, r.luckGap)}
        </div>

        <!-- Potential Section -->
        <div class="potential-section">
            <h3>Where You Should Be</h3>
            <p>Based on the effort you put in (${r.effortPct}%), your age (${r.age}), and your circumstances,
               here is where your life quality <strong>should</strong> be if circumstances were more equitable:</p>
            <div class="potential-score">${r.potentialScore}/100</div>
            ${r.luckGap > 10
                ? `<p><strong>The gap of ${r.luckGap} points</strong> represents factors outside your control -
                   systemic barriers, economic circumstances, health conditions you were born with, or simply
                   bad timing. This is not your fault. You are putting in the work, and the world hasn't
                   caught up to rewarding it fairly yet.</p>`
                : r.luckGap > 0
                ? `<p>There's a small gap of ${r.luckGap} points between where you are and where your effort
                   deserves. Some of this is circumstantial, and some can be bridged with targeted changes.</p>`
                : `<p>Your life quality matches or exceeds what your effort level would typically produce.
                   You've either been fortunate in your circumstances, or you've been very strategic
                   about where you invest your energy.</p>`
            }
        </div>

        <!-- Improvement Suggestions -->
        <div class="suggestions">
            <h3>Personalized Improvement Plan</h3>
            ${generateSuggestions(r)}
        </div>

        <button class="restart-btn" onclick="restartTracker()">Take Assessment Again</button>
    `;
}

function renderCategoryBar(name, score) {
    const color = getScoreColor(score);
    return `
        <div class="category-item">
            <div class="category-header">
                <span class="category-name">${name}</span>
                <span class="category-score" style="color: ${color};">${score}/100</span>
            </div>
            <div class="category-bar">
                <div class="category-bar-fill" style="width: ${score}%; background: ${color};"></div>
            </div>
        </div>
    `;
}

function renderLuckMessage(effort, outcome, gap) {
    if (effort > 60 && outcome < 40) {
        return `<div class="luck-message negative">
            <strong>Life hasn't been fair to you.</strong> You're putting in significant effort (${effort}%)
            but your life quality (${outcome}%) doesn't reflect it. This gap often comes from systemic
            disadvantages, health issues, economic barriers, or circumstances beyond your control.
            Your hard work is real and valid - the results just haven't matched yet.
        </div>`;
    } else if (effort > outcome + 15) {
        return `<div class="luck-message negative">
            <strong>You deserve better outcomes.</strong> Your effort exceeds your current results.
            External factors - whether financial constraints, location, health challenges, or lack of
            opportunities - are holding back what your discipline should produce.
        </div>`;
    } else if (outcome > effort + 15) {
        return `<div class="luck-message positive">
            <strong>Circumstances have favored you.</strong> Your quality of life is higher than your
            effort level alone would predict. This could be due to family support, good location,
            inherited advantages, or fortunate timing. Consider investing more effort to maximize
            what you've been given.
        </div>`;
    } else {
        return `<div class="luck-message neutral">
            <strong>Effort and outcome are aligned.</strong> Your life quality roughly matches the
            effort you're putting in. This is a stable foundation - targeted improvements in your
            weakest areas can shift the balance upward.
        </div>`;
    }
}

function generateSuggestions(r) {
    const suggestions = [];

    // Find weakest areas and generate targeted advice
    const categories = [
        { key: 'mental', score: r.scores.mental, name: 'Mental Health' },
        { key: 'physical', score: r.scores.physical, name: 'Physical Health' },
        { key: 'career', score: r.scores.career, name: 'Career & Income' },
        { key: 'relationships', score: r.scores.relationships, name: 'Relationships' },
        { key: 'environment', score: r.scores.environment, name: 'Environment' }
    ];

    // Sort by worst first
    categories.sort((a, b) => a.score - b.score);

    categories.forEach((cat, index) => {
        const priority = cat.score < 40 ? 'high' : cat.score < 65 ? 'medium' : 'low';
        const advice = getSuggestion(cat.key, cat.score, r);

        if (advice) {
            suggestions.push(`
                <div class="suggestion-item priority-${priority}">
                    <div class="suggestion-icon">${index + 1}</div>
                    <div class="suggestion-content">
                        <h4>${cat.name} (${cat.score}/100)</h4>
                        <p>${advice}</p>
                    </div>
                </div>
            `);
        }
    });

    // Add effort-specific suggestion
    if (r.scores.hardWork < 40) {
        suggestions.push(`
            <div class="suggestion-item priority-high">
                <div class="suggestion-icon">!</div>
                <div class="suggestion-content">
                    <h4>Increase Your Effort Investment</h4>
                    <p>Your effort score is ${r.scores.hardWork}/100. Start with one small daily habit -
                    even 30 minutes of focused work toward a goal. Consistency beats intensity.
                    Set one clear goal this week and track your progress daily.</p>
                </div>
            </div>
        `);
    }

    return suggestions.join('');
}

function getSuggestion(category, score, r) {
    const suggestions = {
        mental: {
            low: `Your mental health score is critically low. Please consider reaching out to a mental health professional - therapy (even online) can be transformative. In the meantime: practice 5-minute daily breathing exercises, limit social media to 30 minutes/day, and try to maintain a consistent sleep schedule. You are not broken - you are dealing with more than most.`,
            medium: `Your mental health could use attention. Consider starting a gratitude journal (3 things daily), regular exercise (even 20-min walks), and setting boundaries with stress sources. If anxiety or low mood persists, talking to a counselor can provide tools you might not discover alone.`,
            good: `Your mental health is in a good place. Maintain it with regular check-ins with yourself, continued social connection, and stress management practices. Prevention is easier than recovery.`
        },
        physical: {
            low: `Your physical health needs urgent attention. Start with the basics: aim for 7-8 hours of sleep, drink more water, and add 15 minutes of walking daily. If you have chronic conditions, ensure you're following up with healthcare providers. Small changes compound - don't try to overhaul everything at once.`,
            medium: `Your physical health has room for improvement. Focus on consistent sleep, reduce processed foods, and aim for 150 minutes of moderate exercise per week. Address any nagging symptoms with a doctor rather than ignoring them.`,
            good: `Your physical health is solid. Keep up your habits and consider adding variety to your exercise routine. Regular checkups remain important for prevention.`
        },
        career: {
            low: `Your career and financial situation is a major pain point. If unemployed: focus on one marketable skill you can develop in 30 days (freelancing, digital skills, trade skills). If employed but struggling: explore side income streams and create a strict budget to build a small emergency fund. ${r.country === 'low' || r.country === 'lower-mid' ? 'In your economic context, remote/online work opportunities may offer better income potential.' : 'Career counseling or networking events can open unexpected doors.'}`,
            medium: `Your career is functional but not thriving. Identify what specifically dissatisfies you - is it income, meaning, or growth? Invest 1 hour daily in skill development related to where you want to be in 2 years. Network with people in roles you aspire to.`,
            good: `Your career is in good shape. Consider mentoring others, negotiating for what you're worth, and ensuring your work aligns with long-term goals, not just short-term comfort.`
        },
        relationships: {
            low: `Your relationship score suggests significant isolation or conflict. This is one of the strongest predictors of life quality. Start small: reconnect with one person you trust, join a community group (online or local), or consider couples/family therapy if specific relationships are strained. You deserve connection - it's a human need, not a luxury.`,
            medium: `Your relationships are adequate but could be deeper. Invest in quality time with key people, practice active listening, and don't be afraid to be vulnerable. If a specific relationship is toxic, setting boundaries isn't selfish - it's necessary.`,
            good: `Your relationships are a strength. Continue nurturing them - they're your best buffer against life's difficulties. Express appreciation regularly and show up when it matters.`
        },
        environment: {
            low: `Your living environment is significantly impacting your quality of life. ${r.country === 'low' || r.country === 'lower-mid' ? 'Many of these challenges are systemic and not your fault. Focus on what you can control: keep your immediate space clean and organized, build community safety networks, and explore any available assistance programs.' : 'Consider whether relocating is feasible, even to a different neighborhood. In the short term, invest in making your immediate space as comfortable and safe as possible. Air purifiers, community involvement, and emergency preparedness can help.'}`,
            medium: `Your environment has some challenges. Focus on improving your immediate living space - organization, cleanliness, and comfort matter more than size. Explore your neighborhood for resources you might not know about (parks, libraries, community centers).`,
            good: `Your environment supports your well-being. Take advantage of nearby resources and green spaces regularly. A good environment is an underrated asset.`
        }
    };

    const level = score < 40 ? 'low' : score < 65 ? 'medium' : 'good';
    return suggestions[category]?.[level] || '';
}

// ---- Helpers ----

function getScoreTier(score) {
    if (score >= 85) return { label: 'Excellent Quality of Life', tier: 'excellent' };
    if (score >= 70) return { label: 'Good Quality of Life', tier: 'good' };
    if (score >= 55) return { label: 'Fair Quality of Life', tier: 'fair' };
    if (score >= 40) return { label: 'Below Average Quality of Life', tier: 'below' };
    if (score >= 25) return { label: 'Poor Quality of Life', tier: 'poor' };
    return { label: 'Critical - Please Seek Support', tier: 'critical' };
}

function getScoreColor(score) {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#3b82f6';
    if (score >= 40) return '#f59e0b';
    if (score >= 20) return '#f97316';
    return '#ef4444';
}

function formatGender(g) {
    const map = { male: 'Male', female: 'Female', nonbinary: 'Non-binary', other: 'Not specified' };
    return map[g] || g;
}

function formatCountry(c) {
    const map = {
        'high': 'High-income country',
        'upper-mid': 'Upper-middle income',
        'lower-mid': 'Lower-middle income',
        'low': 'Low-income country'
    };
    return map[c] || c;
}

function restartTracker() {
    document.getElementById('qualityForm').reset();
    document.getElementById(`step${currentStep}`).classList.remove('active');
    currentStep = 1;
    document.getElementById('step1').classList.add('active');
    document.getElementById('resultsContainer').innerHTML = '';
    updateProgress();
    updateButtons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    updateProgress();
    updateButtons();
});
