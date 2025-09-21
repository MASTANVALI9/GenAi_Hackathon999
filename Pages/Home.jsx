import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Brain, Target, TrendingUp, Users, CheckCircle, ArrowRight, Star, Award, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const features = [
  { icon: Brain, title: "AI-Powered Assessment", description: "30 personalized questions generated based on your skills and resume", color: "blue" },
  { icon: Target, title: "Skill Gap Analysis", description: "Compare your self-assessment with actual quiz performance", color: "purple" },
  { icon: TrendingUp, title: "Career Recommendations", description: "Get tailored career paths and salary insights for your profile", color: "green" },
  { icon: Users, title: "Market Insights", description: "Understand current tech market opportunities and trends", color: "orange" }
];

const testimonials = [
  { name: "Sarah Chen", role: "Software Engineer", content: "The AI assessment helped me identify gaps in my React skills and guided me to a senior position.", rating: 5 },
  { name: "Marcus Rodriguez", role: "Data Scientist", content: "Amazing insights! The career recommendations were spot-on and helped me transition to ML engineering.", rating: 5 },
  { name: "Emily Johnson", role: "Full-Stack Developer", content: "The personalized learning roadmap saved me months of unfocused studying.", rating: 5 }
];

const stats = [
  { label: "Professionals Assessed", value: "10K+" },
  { label: "Career Transitions", value: "2.5K+" },
  { label: "Average Salary Increase", value: "32%" },
  { label: "Success Rate", value: "89%" }
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <Badge className="bg-blue-100 text-blue-800 border-blue-200 px-4 py-2 text-sm font-medium mb-6">
                <Zap className="w-4 h-4 mr-2" />
                Powered by Advanced AI
              </Badge>

              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Discover Your Perfect
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> {" "}Tech Career Path</span>
              </h1>

              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-10 leading-relaxed">
                Get personalized career recommendations through our AI-powered assessment. Take a 30-question quiz tailored to your skills and receive detailed insights about your strengths, skill gaps, and ideal career opportunities.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link to={createPageUrl("Advisor")}>
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-4">
                    <Brain className="w-5 h-5 mr-2" />
                    Start Free Assessment
                  </Button>
                </Link>
                <Link to={createPageUrl("About")}>
                  <Button variant="outline" size="lg" className="text-lg px-8 py-4">
                    Learn More
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Hero Stats */}
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }} className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
          <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Our AI-powered platform provides comprehensive career guidance in just a few simple steps</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              const colorClasses = {
                blue: "bg-blue-100 text-blue-600",
                purple: "bg-purple-100 text-purple-600",
                green: "bg-green-100 text-green-600",
                orange: "bg-orange-100 text-orange-600"
              };

              return (
                <motion.div key={index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: index * 0.1 }}>
                  <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
                    <CardHeader className="text-center">
                      <div className={`w-16 h-16 rounded-2xl ${colorClasses[feature.color]} flex items-center justify-center mx-auto mb-4`}>
                        <IconComponent className="w-8 h-8" />
                      </div>
                      <CardTitle className="text-xl font-semibold">{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 text-center leading-relaxed">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* The rest of the original Home sections can be placed here unchanged as needed */}
    </div>
  );
}


