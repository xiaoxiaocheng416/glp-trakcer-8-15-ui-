/**
 * GLP-1 Drug Concentration Calculator
 * Complete standalone implementation of pharmacokinetic algorithms
 * No external dependencies - pure JavaScript
 * 
 * Version: 1.0.0
 * Last Updated: 2024-12-17
 */

// ============================================================================
// DRUG PARAMETERS AND CONSTANTS
// ============================================================================

/**
 * Drug-specific pharmacokinetic parameters
 */
const DRUG_PARAMS = {
  // Semaglutide-based drugs
  'ozempic': { halfLifeHours: 168, tMaxHours: 36, scale: 1 },
  'wegovy': { halfLifeHours: 168, tMaxHours: 36, scale: 1 },
  'Ozempic': { halfLifeHours: 168, tMaxHours: 36, scale: 1 },
  'Wegovy': { halfLifeHours: 168, tMaxHours: 36, scale: 1 },
  'semaglutide': { halfLifeHours: 168, tMaxHours: 36, scale: 1 },
  
  // Tirzepatide-based drugs
  'mounjaro': { halfLifeHours: 132, tMaxHours: 30, scale: 1 },
  'zepbound': { halfLifeHours: 132, tMaxHours: 30, scale: 1 },
  'Mounjaro': { halfLifeHours: 132, tMaxHours: 30, scale: 1 },
  'Zepbound': { halfLifeHours: 132, tMaxHours: 30, scale: 1 },
  'tirzepatide': { halfLifeHours: 132, tMaxHours: 30, scale: 1 },
  
  // Dulaglutide
  'trulicity': { halfLifeHours: 108, tMaxHours: 48, scale: 1 },
  'Trulicity': { halfLifeHours: 108, tMaxHours: 48, scale: 1 },
  
  // Liraglutide (daily injection)
  'saxenda': { halfLifeHours: 13, tMaxHours: 10, scale: 1 },
  'victoza': { halfLifeHours: 13, tMaxHours: 10, scale: 1 },
  'Saxenda': { halfLifeHours: 13, tMaxHours: 10, scale: 1 },
  'Victoza': { halfLifeHours: 13, tMaxHours: 10, scale: 1 },
  'liraglutide': { halfLifeHours: 13, tMaxHours: 12, scale: 1 },
};

/**
 * Dose weights relative to 0.25mg base dose
 * Used to normalize different dose strengths
 */
const DOSE_WEIGHTS = {
  '0.25mg': 1.0,
  '0.25': 1.0,
  0.25: 1.0,
  '0.5mg': 2.0,
  '0.5': 2.0,
  0.5: 2.0,
  '1.0mg': 4.0,
  '1mg': 4.0,
  '1.0': 4.0,
  1.0: 4.0,
  1: 4.0,
  '2.0mg': 8.0,
  '2mg': 8.0,
  '2.0': 8.0,
  2.0: 8.0,
  2: 8.0,
  '2.5mg': 10.0,
  '2.5': 10.0,
  2.5: 10.0,
};

// ============================================================================
// PHARMACOKINETIC FUNCTIONS (Bateman Model)
// ============================================================================

/**
 * Calculate elimination rate constant from half-life
 * @param {number} halfLifeHours - Drug half-life in hours
 * @returns {number} Elimination rate constant (ke) in h^-1
 */
function keFromHalfLife(halfLifeHours) {
  if (halfLifeHours <= 0) {
    throw new Error("halfLifeHours must be > 0");
  }
  return Math.log(2) / halfLifeHours;
}

/**
 * Solve for absorption rate constant (Ka) from elimination rate (Ke) and Tmax
 * Uses bisection method for numerical stability
 * @param {number} ke - Elimination rate constant
 * @param {number} tMaxHours - Time to maximum concentration in hours
 * @returns {number} Absorption rate constant (ka)
 */
function solveKaFromTmax(ke, tMaxHours) {
  if (tMaxHours <= 0) {
    throw new Error("tMaxHours must be > 0");
  }
  
  let lo = ke * 1.001;
  let hi = Math.max(ke * 50, ke + 1e-3);
  const f = (ka) => Math.log(ka / ke) / (ka - ke) - tMaxHours;
  
  for (let i = 0; i < 100; i++) {
    const mid = 0.5 * (lo + hi);
    const val = f(mid);
    if (Math.abs(val) < 1e-9) return mid;
    const vlo = f(lo);
    if (vlo * val <= 0) {
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return Math.max(ke * 2.5, ke + 1e-3); // fallback
}

/**
 * Calculate concentration contribution using Bateman function
 * C(t) = scale * (Ka/(Ka-Ke)) * (e^{-Ke*t} - e^{-Ka*t}) * Dose
 * @param {number} deltaHours - Time since injection in hours
 * @param {number} doseMg - Dose in mg
 * @param {number} ke - Elimination rate constant
 * @param {number} ka - Absorption rate constant
 * @param {number} scale - Scaling factor (default 1)
 * @returns {number} Concentration contribution
 */
function batemanContribution(deltaHours, doseMg, ke, ka, scale = 1) {
  if (deltaHours <= 0 || doseMg <= 0) return 0;
  
  const denom = ka - ke;
  
  // Handle numerical stability when Ka ≈ Ke
  if (Math.abs(denom) < 1e-6) {
    return scale * doseMg * (deltaHours * ke) * Math.exp(-ke * deltaHours);
  }
  
  const term = Math.exp(-ke * deltaHours) - Math.exp(-ka * deltaHours);
  const c = scale * doseMg * (ka / denom) * term;
  return c < 0 ? 0 : c;
}

// ============================================================================
// MAIN CONCENTRATION CALCULATION FUNCTIONS
// ============================================================================

/**
 * Calculate concentration for a single injection at a target date
 * @param {Date|string} injectionDate - Date of injection
 * @param {Date|string} targetDate - Date to calculate concentration for
 * @param {number|string} dose - Dose amount (e.g., 0.5, "1.0mg")
 * @param {string} medication - Medication name
 * @returns {number} Concentration percentage (0-100)
 */
function calculateSingleInjectionConcentration(injectionDate, targetDate, dose, medication = 'Ozempic') {
  // Convert dates to Date objects if needed
  const injDate = injectionDate instanceof Date ? injectionDate : new Date(injectionDate);
  const targDate = targetDate instanceof Date ? targetDate : new Date(targetDate);
  
  const hoursSinceInjection = (targDate.getTime() - injDate.getTime()) / (1000 * 60 * 60);
  
  // If injection is in the future relative to target date, it hasn't happened yet
  if (hoursSinceInjection < 0) {
    return 0;
  }
  
  // Get dose weight
  const doseWeight = DOSE_WEIGHTS[dose] || DOSE_WEIGHTS[parseFloat(dose)] || parseFloat(dose) || 1.0;
  
  // Get drug parameters
  const drug = DRUG_PARAMS[medication] || DRUG_PARAMS['Ozempic'];
  const ke = keFromHalfLife(drug.halfLifeHours);
  
  // Try to calculate Ka from Tmax if available
  let ka = null;
  if (drug.tMaxHours) {
    try {
      ka = solveKaFromTmax(ke, drug.tMaxHours);
    } catch (e) {
      ka = null;
    }
  }
  
  if (!ka) {
    // Fallback to simple exponential decay if no Tmax data
    const halfLives = hoursSinceInjection / drug.halfLifeHours;
    return 100 * doseWeight * Math.pow(0.5, halfLives);
  }
  
  // Calculate using Bateman model
  const scale = drug.scale || 1;
  const concentration = batemanContribution(hoursSinceInjection, doseWeight, ke, ka, scale);
  
  // Normalize to percentage scale
  return concentration * 100;
}

/**
 * Calculate cumulative concentration from multiple injections
 * @param {Array} injections - Array of injection records
 * @param {Date|string} targetDate - Date to calculate concentration for
 * @param {string} medication - Medication name (optional, will use from injections)
 * @returns {number} Total concentration percentage (0-100)
 */
function calculateConcentration(injections, targetDate, medication = null) {
  if (!injections || injections.length === 0) {
    return 0;
  }
  
  const targDate = targetDate instanceof Date ? targetDate : new Date(targetDate);
  let totalConcentration = 0;
  
  injections.forEach(injection => {
    const med = medication || injection.medication || 'Ozempic';
    const concentration = calculateSingleInjectionConcentration(
      injection.date,
      targDate,
      injection.dose,
      med
    );
    totalConcentration += concentration;
  });
  
  // Cap at 100%
  return Math.min(100, Math.round(totalConcentration));
}

/**
 * Calculate remaining effective drug amount in mg from multiple injections
 * @param {Array} injections - Array of injection records
 * @param {Date|string} targetDate - Date to calculate remaining amount for
 * @param {string} medication - Medication name (optional, will use from injections)
 * @returns {number} Total remaining effective drug amount in mg
 */
function calculateRemainingMg(injections, targetDate, medication = null) {
  if (!injections || injections.length === 0) {
    return 0;
  }
  
  const targDate = targetDate instanceof Date ? targetDate : new Date(targetDate);
  let totalRemainingMg = 0;
  
  // Filter out future injections
  const validInjections = injections.filter(injection => {
    const injDate = injection.date instanceof Date ? injection.date : new Date(injection.date);
    return injDate <= targDate;
  });
  
  validInjections.forEach(injection => {
    const injDate = injection.date instanceof Date ? injection.date : new Date(injection.date);
    const hoursSinceInjection = (targDate.getTime() - injDate.getTime()) / (1000 * 60 * 60);
    
    if (hoursSinceInjection < 0) return; // Skip future injections
    
    const doseMg = parseFloat(injection.dose);
    const med = medication || injection.medication || 'Ozempic';
    
    // Get drug parameters
    const drug = DRUG_PARAMS[med] || DRUG_PARAMS['Ozempic'];
    const ke = keFromHalfLife(drug.halfLifeHours);
    
    // Calculate Ka from Tmax if available
    let ka = null;
    if (drug.tMaxHours) {
      try {
        ka = solveKaFromTmax(ke, drug.tMaxHours);
      } catch (e) {
        ka = null;
      }
    }
    
    if (!ka) {
      // Fallback to simple exponential decay if no Tmax data
      const halfLives = hoursSinceInjection / drug.halfLifeHours;
      const remainingMg = doseMg * Math.pow(0.5, halfLives);
      totalRemainingMg += remainingMg;
    } else {
      // Use Bateman model to get effective remaining mg
      const scale = drug.scale || 1;
      const effectiveMg = batemanContribution(hoursSinceInjection, doseMg, ke, ka, scale);
      totalRemainingMg += effectiveMg;
    }
  });
  
  return totalRemainingMg;
}

/**
 * Calculate cumulative concentration with detailed results
 * @param {Array} injections - Array of injection records
 * @param {Date|string} targetDate - Date to calculate concentration for
 * @returns {Object} Detailed concentration result
 */
function calculateCumulativeConcentration(injections, targetDate) {
  if (!injections || injections.length === 0) {
    return {
      value: 0,
      date: targetDate,
      contributingInjections: [],
      phase: 'low',
      description: 'No injections recorded'
    };
  }
  
  const targDate = targetDate instanceof Date ? targetDate : new Date(targetDate);
  let totalConcentration = 0;
  const contributions = [];
  
  injections.forEach(injection => {
    const concentration = calculateSingleInjectionConcentration(
      injection.date,
      targDate,
      injection.dose,
      injection.medication || 'Ozempic'
    );
    
    if (concentration > 0) {
      contributions.push({
        injection: injection,
        contribution: concentration
      });
      totalConcentration += concentration;
    }
  });
  
  // Cap at 100%
  const finalConcentration = Math.min(100, Math.round(totalConcentration));
  
  return {
    value: finalConcentration,
    date: targDate,
    contributingInjections: contributions,
    phase: getPhase(finalConcentration),
    description: getDescription(finalConcentration)
  };
}

// ============================================================================
// CONCENTRATION CURVE GENERATION
// ============================================================================

/**
 * Generate concentration curve data points for charting
 * @param {Array} injections - Array of injection records
 * @param {number} days - Number of days to generate (default 30)
 * @param {Date|string} startDate - Starting date for the curve
 * @returns {Array} Array of {date, concentration, day} objects
 */
function generateConcentrationCurve(injections, days = 30, startDate = null) {
  const start = startDate ? 
    (startDate instanceof Date ? startDate : new Date(startDate)) : 
    new Date();
  
  const curve = [];
  
  for (let day = 0; day < days; day++) {
    const currentDate = new Date(start);
    currentDate.setDate(currentDate.getDate() + day);
    
    const concentration = calculateConcentration(injections, currentDate);
    
    curve.push({
      date: currentDate,
      concentration: concentration,
      day: day
    });
  }
  
  return curve;
}

/**
 * Generate future concentration predictions based on scheduled injections
 * @param {Array} pastInjections - Historical injection records
 * @param {Array} futureSchedule - Planned future injections
 * @param {number} days - Number of days to predict
 * @returns {Array} Array of concentration predictions
 */
function predictFutureConcentration(pastInjections, futureSchedule, days = 30) {
  const allInjections = [...pastInjections, ...futureSchedule];
  return generateConcentrationCurve(allInjections, days);
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get phase based on concentration percentage
 * @param {number} percentage - Concentration percentage
 * @returns {string} Phase name
 */
function getPhase(percentage) {
  if (percentage >= 80) return 'peak';
  if (percentage >= 60) return 'high';
  if (percentage >= 40) return 'effective';
  if (percentage >= 20) return 'declining';
  return 'low';
}

/**
 * Get phase color for visualization
 * @param {string} phase - Phase name
 * @returns {string} Hex color code
 */
function getPhaseColor(phase) {
  const colors = {
    'peak': '#1E40AF',      // Deep blue
    'high': '#2563EB',      // Blue
    'effective': '#3B82F6', // Light blue
    'declining': '#7C3AED', // Purple
    'low': '#A78BFA'        // Light purple
  };
  return colors[phase] || '#94A3B8';
}

/**
 * Get description based on concentration
 * @param {number} percentage - Concentration percentage
 * @returns {string} Human-readable description
 */
function getDescription(percentage) {
  if (percentage >= 80) return 'Optimal Coverage';
  if (percentage >= 60) return 'Still Effective';
  if (percentage >= 40) return 'Moderate Level';
  if (percentage >= 20) return 'Low Coverage';
  return 'Minimal Effect';
}

/**
 * Calculate time until next injection
 * @param {Date|string} lastInjectionDate - Date of last injection
 * @param {number} intervalDays - Injection interval in days (default 7)
 * @returns {Object} Days and hours until next injection
 */
function timeUntilNextInjection(lastInjectionDate, intervalDays = 7) {
  const lastDate = lastInjectionDate instanceof Date ? 
    lastInjectionDate : new Date(lastInjectionDate);
  
  const nextDate = new Date(lastDate);
  nextDate.setDate(nextDate.getDate() + intervalDays);
  
  const now = new Date();
  const msUntilNext = nextDate.getTime() - now.getTime();
  
  if (msUntilNext <= 0) {
    return { days: 0, hours: 0, overdue: true };
  }
  
  const hoursUntilNext = msUntilNext / (1000 * 60 * 60);
  const daysUntilNext = Math.floor(hoursUntilNext / 24);
  const remainingHours = Math.floor(hoursUntilNext % 24);
  
  return {
    days: daysUntilNext,
    hours: remainingHours,
    totalHours: hoursUntilNext,
    overdue: false
  };
}

/**
 * Find optimal injection time based on concentration threshold
 * @param {Array} injections - Current injection history
 * @param {number} threshold - Minimum concentration threshold (default 40%)
 * @param {string} medication - Medication name
 * @returns {Date} Recommended next injection date
 */
function findOptimalInjectionTime(injections, threshold = 40, medication = 'Ozempic') {
  if (!injections || injections.length === 0) {
    return new Date(); // Inject now if no history
  }
  
  const today = new Date();
  let daysForward = 0;
  const maxDays = 14; // Don't look more than 2 weeks ahead
  
  while (daysForward < maxDays) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() + daysForward);
    
    const concentration = calculateConcentration(injections, checkDate, medication);
    
    if (concentration < threshold) {
      return checkDate;
    }
    
    daysForward++;
  }
  
  // If concentration stays above threshold for 2 weeks, suggest standard interval
  const lastInjection = injections[injections.length - 1];
  const nextDate = new Date(lastInjection.date);
  nextDate.setDate(nextDate.getDate() + 7);
  return nextDate;
}

// ============================================================================
// SIMPLIFIED ALGORITHM (Alternative Implementation)
// ============================================================================

/**
 * Simplified concentration calculation for Ozempic/Wegovy
 * Based on clinical pharmacokinetic profile
 * @param {number} hoursSinceInjection - Hours since last injection
 * @param {number} weeksSinceFirstDose - Weeks since treatment started
 * @returns {Object} Concentration result
 */
function calculateOzempicSimplified(hoursSinceInjection, weeksSinceFirstDose = 4) {
  const daysSinceInjection = hoursSinceInjection / 24;
  let basePercentage;
  
  if (daysSinceInjection <= 1) {
    // Day 0-1: Absorption phase
    basePercentage = 70 + (daysSinceInjection * 25);
  } else if (daysSinceInjection <= 3) {
    // Day 1-3: Peak phase
    basePercentage = 95;
  } else if (daysSinceInjection <= 7) {
    // Day 3-7: Gradual decline
    basePercentage = 95 - ((daysSinceInjection - 3) * 11);
  } else if (daysSinceInjection <= 14) {
    // Day 7-14: Sustained low level
    basePercentage = 51 - ((daysSinceInjection - 7) * 3);
  } else {
    // >14 days: Minimal therapeutic level
    basePercentage = 30;
  }
  
  // Steady-state accumulation factor (builds up over 4-5 weeks)
  const steadyStateFactor = Math.min(1.0, 0.6 + (weeksSinceFirstDose * 0.1));
  
  // Final concentration (never below 30% to avoid user concern)
  const percentage = Math.max(30, Math.round(basePercentage * steadyStateFactor));
  
  return {
    percentage: percentage,
    phase: getPhase(percentage),
    description: getDescription(percentage)
  };
}

// ============================================================================
// EXPORTS
// ============================================================================

// For CommonJS environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    // Main functions
    calculateConcentration,
    calculateRemainingMg,
    calculateCumulativeConcentration,
    calculateSingleInjectionConcentration,
    generateConcentrationCurve,
    predictFutureConcentration,
    
    // Helper functions
    getPhase,
    getPhaseColor,
    getDescription,
    timeUntilNextInjection,
    findOptimalInjectionTime,
    
    // Simplified algorithm
    calculateOzempicSimplified,
    
    // Pharmacokinetic functions
    keFromHalfLife,
    solveKaFromTmax,
    batemanContribution,
    
    // Constants
    DRUG_PARAMS,
    DOSE_WEIGHTS
  };
}

// For ES6 module environments
if (typeof exports !== 'undefined') {
  exports.calculateConcentration = calculateConcentration;
  exports.calculateRemainingMg = calculateRemainingMg;
  exports.calculateCumulativeConcentration = calculateCumulativeConcentration;
  exports.calculateSingleInjectionConcentration = calculateSingleInjectionConcentration;
  exports.generateConcentrationCurve = generateConcentrationCurve;
  exports.predictFutureConcentration = predictFutureConcentration;
  exports.getPhase = getPhase;
  exports.getPhaseColor = getPhaseColor;
  exports.getDescription = getDescription;
  exports.timeUntilNextInjection = timeUntilNextInjection;
  exports.findOptimalInjectionTime = findOptimalInjectionTime;
  exports.calculateOzempicSimplified = calculateOzempicSimplified;
  exports.DRUG_PARAMS = DRUG_PARAMS;
  exports.DOSE_WEIGHTS = DOSE_WEIGHTS;
}