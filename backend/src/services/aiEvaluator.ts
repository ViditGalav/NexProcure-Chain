/**
 * AI Evaluation Engine - 5 Scoring Algorithms
 * For bid evaluation in the Blockchain Tender Allocation System
 */

export interface ContractorData {
    reputation_score: number; // 0-10
    past_projects: number;
    completion_rate: number;  // 0-100
    average_rating: number;   // 0-5
}

export interface BidData {
    bid_amount: number;
    estimated_completion_days: number;
}

export interface TenderData {
    budget: number;
}

export interface AIBreakdown {
    reputation_score: number;
    risk_assessment: number;
    risk_level: string;
    anomaly_score: number;
    is_anomaly: boolean;
    cost_quality_balance: number;
    final_mcda_score: number;
}

/**
 * Algorithm 1: Weighted Multi-Factor Reputation Scoring
 * Score = 10 × [(reputation/10)×0.30 + (min(projects,20)/20)×0.30 + (completionRate/100)×0.25 + (rating/5)×0.15]
 */
export function calculateReputationScore(contractor: ContractorData): number {
    const reputationFactor = (contractor.reputation_score / 10) * 0.30;
    const projectsFactor = (Math.min(contractor.past_projects, 20) / 20) * 0.30;
    const completionFactor = (contractor.completion_rate / 100) * 0.25;
    const ratingFactor = (contractor.average_rating / 5) * 0.15;

    const score = 10 * (reputationFactor + projectsFactor + completionFactor + ratingFactor);
    return Math.round(score * 100) / 100; // 2 decimal places
}

/**
 * Algorithm 2: Multi-Factor Risk Assessment
 * Returns risk score (0-1) and risk level
 */
export function calculateRiskAssessment(
    contractor: ContractorData,
    bid: BidData,
    tender: TenderData
): { riskScore: number; riskLevel: string } {
    const experienceRisk = Math.max(0, (5 - contractor.past_projects) * 0.1);
    const completionRisk = Math.max(0, (100 - contractor.completion_rate) * 0.01);

    const priceRatio = bid.bid_amount / tender.budget;
    let priceRisk: number;
    if (priceRatio < 0.7) {
        priceRisk = 0.3;
    } else if (priceRatio > 1.2) {
        priceRisk = 0.2;
    } else {
        priceRisk = 0.1;
    }

    const totalRisk = Math.min(experienceRisk + completionRisk + priceRisk, 1.0);

    let riskLevel: string;
    if (totalRisk < 0.3) {
        riskLevel = "Low";
    } else if (totalRisk <= 0.6) {
        riskLevel = "Medium";
    } else {
        riskLevel = "High";
    }

    return {
        riskScore: Math.round(totalRisk * 100) / 100,
        riskLevel,
    };
}

/**
 * Algorithm 3: Statistical Anomaly Detection (Z-Score)
 * Detects if a bid amount is statistically anomalous
 */
export function calculateAnomalyScore(
    bidAmount: number,
    allBidAmounts: number[]
): { zScore: number; isAnomaly: boolean; penalty: number } {
    if (allBidAmounts.length < 2) {
        return { zScore: 0, isAnomaly: false, penalty: 0 };
    }

    const mean = allBidAmounts.reduce((a, b) => a + b, 0) / allBidAmounts.length;
    const variance = allBidAmounts.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / allBidAmounts.length;
    const stdDev = Math.sqrt(variance);

    if (stdDev === 0) {
        return { zScore: 0, isAnomaly: false, penalty: 0 };
    }

    const zScore = Math.abs(bidAmount - mean) / stdDev;
    const isAnomaly = zScore > 2.0;
    const penalty = isAnomaly ? Math.min(zScore / 3.0, 1.0) * 2 : 0;

    return {
        zScore: Math.round(zScore * 100) / 100,
        isAnomaly,
        penalty: Math.round(penalty * 100) / 100,
    };
}

/**
 * Algorithm 4: Cost-Quality Balance Analysis
 * Evaluates the balance between cost efficiency and quality
 */
export function calculateCostQualityBalance(
    contractor: ContractorData,
    bid: BidData,
    tender: TenderData
): number {
    const costRatio = bid.bid_amount / tender.budget;

    let costScore: number;
    if (costRatio < 0.6) {
        costScore = 0.6;
    } else if (costRatio <= 1.0) {
        costScore = 1.0 - (costRatio - 0.6) * 0.5;
    } else {
        costScore = Math.max(0.2, 1.0 - (costRatio - 1.0));
    }

    const qualityScore = (contractor.reputation_score + contractor.average_rating) / 10;
    const balance = costScore * 0.6 + qualityScore * 0.4;
    const finalScore = balance * 10;

    return Math.round(finalScore * 100) / 100;
}

/**
 * Algorithm 5: MCDA Final Score Aggregation
 * Combines all algorithm scores into a final score
 */
export function calculateFinalMCDA(
    reputationScore: number,
    costQualityBalance: number,
    riskScore: number,
    anomalyPenalty: number
): number {
    const final =
        reputationScore * 0.30 +
        costQualityBalance * 0.25 +
        (1 - riskScore) * 10 * 0.20 -
        anomalyPenalty;

    const clamped = Math.max(0, Math.min(10, final));
    return Math.round(clamped * 100) / 100;
}

/**
 * Main evaluation function - runs all 5 algorithms
 */
export function evaluateBid(
    contractor: ContractorData,
    bid: BidData,
    tender: TenderData,
    allBidAmounts: number[]
): AIBreakdown {
    // Algorithm 1: Reputation Score
    const reputationScore = calculateReputationScore(contractor);

    // Algorithm 2: Risk Assessment
    const { riskScore, riskLevel } = calculateRiskAssessment(contractor, bid, tender);

    // Algorithm 3: Anomaly Detection
    const { zScore, isAnomaly, penalty } = calculateAnomalyScore(bid.bid_amount, allBidAmounts);

    // Algorithm 4: Cost-Quality Balance
    const costQualityBalance = calculateCostQualityBalance(contractor, bid, tender);

    // Algorithm 5: MCDA Final Score
    const finalScore = calculateFinalMCDA(reputationScore, costQualityBalance, riskScore, penalty);

    return {
        reputation_score: reputationScore,
        risk_assessment: riskScore,
        risk_level: riskLevel,
        anomaly_score: zScore,
        is_anomaly: isAnomaly,
        cost_quality_balance: costQualityBalance,
        final_mcda_score: finalScore,
    };
}
