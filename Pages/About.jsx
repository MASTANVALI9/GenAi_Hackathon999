import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Brain, Target, Users, Award, CheckCircle, ArrowRight, Lightbulb, Shield, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const benefits = [
  { icon: Brain, title: "AI-Powered Intelligence", description: "Our advanced AI analyzes your skills and generates personalized questions tailored to your experience level." },
  { icon: Target, title: "Accurate Skill Assessment", description: "Get precise insights into your technical abilities with questions that test real-world knowledge and practical skills." },
  { icon: Users, title: "Personalized Career Paths", description: "Receive tailored career recommendations based on your unique skill set, experience, and market opportunities." },
  { icon: Award, title: "Professional Growth", description: "Access detailed learning roadmaps and actionable next steps to advance your career in tech." }
];

const features = [
  { icon: Lightbulb, title: "Smart Question Generation", description: "30 questions intelligently crafted from your skills profile and resume analysis" },
  { icon: Shield, title: "Privacy First", description: "Your data is secure and used only to provide personalized recommendations" },
  { icon: Clock, title: "Quick & Efficient", description: "Complete assessment in 15-20 minutes and get instant detailed results" }
];

export default function AboutPage() {
  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <section className="text-center mb-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-8">
              <Brain className="w-10 h-10 text-white" />
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">About AI Career Advisor</h1>

            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              We're revolutionizing career guidance in the tech industry through artificial intelligence. Our platform helps professionals discover their ideal career path by providing personalized assessments and actionable insights.
            </p>
          </motion.div>
        </section>

        {/* Mission Section */}
        <section className="mb-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-6">
                We believe that every tech professional deserves clear guidance on their career journey. Traditional career advice is often generic and outdated. That's why we've built an AI-powered platform that provides personalized, data-driven insights tailored to your unique skills and goals.
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                Our mission is to democratize access to expert career guidance, helping professionals at all levels make informed decisions about their career development and achieve their full potential in the rapidly evolving tech landscape.
              </p>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="relative">
              <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-2xl p-8">
                <div className="grid grid-cols-2 gap-6 text-center">
                  <div>
                    <div className="text-3xl font-bold text-blue-600 mb-2">10K+</div>
                    <div className="text-sm text-gray-600">Professionals Helped</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-purple-600 mb-2">89%</div>
                    <div className="text-sm text-gray-600">Success Rate</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-green-600 mb-2">32%</div>
                    <div className="text-sm text-gray-600">Avg. Salary Increase</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-orange-600 mb-2">2.5K+</div>
                    <div className="text-sm text-gray-600">Career Transitions</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How Our AI Assessment Works</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Our sophisticated AI engine creates a comprehensive evaluation of your technical skills</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Profile Analysis", description: "We analyze your resume (if provided) and manually entered skills to understand your background" },
              { step: "02", title: "Question Generation", description: "AI generates 30 personalized questions: 20 based on your skills, 10 from resume analysis" },
              { step: "03", title: "Intelligent Scoring", description: "Advanced algorithms compare your self-assessment with quiz performance to identify skill gaps" }
            ].map((item, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: index * 0.1 }}>
                <Card className="text-center h-full border-0 shadow-lg">
                  <CardHeader>
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <span className="text-white font-bold text-xl">{item.step}</span>
                    </div>
                    <CardTitle className="text-xl font-semibold">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 leading-relaxed">{item.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Benefits */}
        <section className="mb-20 bg-white/50 rounded-3xl p-8 md:p-12">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Choose Our Platform?</h2>
            <p className="text-xl text-gray-600">Experience the next generation of career guidance technology</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {benefits.map((benefit, index) => {
              const IconComponent = benefit.icon;
              return (
                <motion.div key={index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: index * 0.1 }} className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <IconComponent className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">{benefit.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{benefit.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Features */}
        <section className="mb-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Platform Features</h2>
            <p className="text-xl text-gray-600">Everything you need for comprehensive career guidance</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <motion.div key={index} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: index * 0.1 }}>
                  <Card className="text-center h-full border-0 shadow-lg hover:shadow-xl transition-shadow">
                    <CardContent className="p-8">
                      <div className="w-16 h-16 bg-gradient-to-r from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <IconComponent className="w-8 h-8 text-purple-600" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
                      <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* What You Get */}
        <section className="mb-20">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-3xl p-8 md:p-12">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">What You'll Receive</h2>
              <p className="text-xl text-gray-600">Comprehensive insights delivered in an easy-to-understand format</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {[
                "Detailed skill gap analysis with visual comparisons",
                "Personalized career path recommendations with salary ranges",
                "Priority-ranked skills to improve with learning resources",
                "Phase-by-phase learning roadmap with specific goals",
                "Current market opportunities and trends analysis",
                "Actionable next steps for career advancement"
              ].map((item, index) => (
                <motion.div key={index} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: index * 0.1 }} className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                  <p className="text-gray-700 font-medium">{item}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">Ready to Transform Your Career?</h2>
            <p className="text-xl text-gray-600 mb-8">Join thousands of professionals who have discovered their ideal career path with our AI-powered platform</p>
            <Link to={createPageUrl("Advisor")}>
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8 py-4">
                <Brain className="w-5 h-5 mr-2" />
                Start Your Free Assessment
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <p className="text-sm text-gray-500 mt-4">No registration required • Complete in 15-20 minutes • Get instant results</p>
          </motion.div>
        </section>
      </div>
    </div>
  );
}


