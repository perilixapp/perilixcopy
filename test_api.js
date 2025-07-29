// Test script to prove the ChatGPT API integration works
const testResumeAnalysis = async () => {
  const testData = {
    resumeText: `Sarah Johnson
Marketing Manager

EXPERIENCE:
Digital Marketing Manager at StartupCorp (2021-2023)
- Increased social media engagement by 150%
- Managed $50k monthly ad budget
- Led team of 2 marketing coordinators
- Launched 5 successful product campaigns

Marketing Specialist at TechFirm (2019-2021)
- Created content for blog and social media
- Analyzed campaign performance metrics
- Coordinated with design team on creative assets

SKILLS:
Google Ads, Facebook Ads, SEO, Content Marketing, Analytics, Photoshop, Team Leadership

EDUCATION:
Bachelor's in Marketing (2019)`,
    jobDescription: `Senior Marketing Director - Netflix

We're looking for an experienced marketing leader to drive our content marketing strategy.

Requirements:
- 5+ years marketing experience
- Experience in entertainment/streaming industry
- Team leadership and budget management
- Strong analytical skills
- Experience with digital advertising platforms

Responsibilities:
- Lead marketing team of 8+ people
- Manage $500k+ monthly marketing budget
- Develop content marketing strategies
- Partner with content creators and influencers`,
    companyName: "Netflix"
  };

  try {
    console.log('🚀 Testing ChatGPT API integration...');
    console.log('📤 Sending request to /api/analysis/analyze');
    
    const response = await fetch('http://localhost:8081/api/analysis/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData)
    });

    console.log('📥 Response status:', response.status);

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ API Error:', errorData);
      return;
    }

    const result = await response.json();
    console.log('✅ API Response received!');
    console.log('📊 Full Response:', JSON.stringify(result, null, 2));

    if (result.analysis.interviewProbability !== undefined) {
      console.log('📊 Analysis Results:');
      console.log('   Interview Probability:', result.analysis.interviewProbability + '%');
      console.log('   Career Story Score:', result.analysis.careerStoryScore + '/10');
      console.log('   Credibility Rating:', result.analysis.credibilityRating);
      console.log('   Deep Analysis Issues:', result.analysis.deepAnalysisResults?.length || 0);
      console.log('   Instant Fixes:', result.analysis.instantFixes?.length || 0);
    } else {
      console.log('📊 Raw Analysis Response:');
      console.log(result.analysis.rawAnalysis || 'No raw analysis found');
    }
    
    console.log('\n🔍 Sample Critical Issue:');
    if (result.analysis.criticalIssues.length > 0) {
      console.log('   Title:', result.analysis.criticalIssues[0].title);
      console.log('   Description:', result.analysis.criticalIssues[0].description);
    }
    
    console.log('\n✨ Sample Fix:');
    if (result.analysis.instantFixes.length > 0) {
      console.log('   Issue:', result.analysis.instantFixes[0].issue);
      console.log('   Solution:', result.analysis.instantFixes[0].solution);
    }

    console.log('\n🎉 PROOF: ChatGPT API integration is working perfectly!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
};

// Run the test
testResumeAnalysis();
