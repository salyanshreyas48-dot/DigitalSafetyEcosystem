export function generateLearningRecommendations(progress) {
  const recommendations = [];

  const challengeAccuracy =
    progress.challengeAttempts > 0
      ? (progress.correctChallenges / progress.challengeAttempts) * 100
      : null;

  if (progress.lessonsCompleted === 0) {
    recommendations.push({
      priority: "high",
      title: "Start your learning journey",
      description:
        "Begin with a foundational cyber-safety lesson to build your knowledge.",
      action: "Explore lessons",
      link: "/learning-centre",
      reason: "No completed lessons yet.",
    });
  }

  if (
    challengeAccuracy !== null &&
    challengeAccuracy < 70
  ) {
    recommendations.push({
      priority: "high",
      title: "Improve threat identification",
      description:
        "Practise recognising suspicious messages, links and online behaviour.",
      action: "Practise challenges",
      link: "/challenges",
      reason: `Your challenge accuracy is ${Math.round(challengeAccuracy)}%.`,
    });
  }

  if (
    progress.assessmentAttempts > 0 &&
    progress.averageAssessmentPercentage !== null &&
    progress.averageAssessmentPercentage < 60
  ) {
    recommendations.push({
      priority: "high",
      title: "Revise important concepts",
      description:
        "Revisit your learning material before attempting another assessment.",
      action: "Review learning tracks",
      link: "/learning-centre",
      reason: `Your average assessment score is ${progress.averageAssessmentPercentage}%.`,
    });
  }

  if (progress.activityLast7Days === 0) {
    recommendations.push({
      priority: "medium",
      title: "Restart your learning routine",
      description:
        "A short lesson is a good way to resume your cyber-safety learning.",
      action: "Continue learning",
      link: "/learning-centre",
      reason: "No learning events recorded in the last seven days.",
    });
  }

  if (
    challengeAccuracy !== null &&
    challengeAccuracy >= 85 &&
    progress.averageAssessmentPercentage !== null &&
    progress.averageAssessmentPercentage >= 80
  ) {
    recommendations.push({
      priority: "medium",
      title: "Explore advanced topics",
      description:
        "Your recent performance is strong. Explore more challenging cyber-safety topics.",
      action: "Explore lessons",
      link: "/learning-centre",
      reason: "Strong challenge and assessment performance.",
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      priority: "medium",
      title: "Keep strengthening your knowledge",
      description:
        "Continue learning and practising to build consistent cyber-safety skills.",
      action: "Explore challenges",
      link: "/challenges",
      reason: "No immediate learning gaps identified by the current rules.",
    });
  }

  return recommendations;
}
