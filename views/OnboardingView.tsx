
import React, { useState } from 'react';

interface OnboardingViewProps {
  onComplete: () => void;
}

const steps = [
  {
    title: "Welcome to ACL",
    description: "Ambient Context Layer helps you maintain awareness of your surroundings through haptics and audio.",
    icon: "👋"
  },
  {
    title: "How it Works",
    description: "The app uses your camera to 'see' the environment and informs you about context changes like moving from a street to a grocery store.",
    icon: "👁️"
  },
  {
    title: "Feedback Cues",
    description: "Haptics pulses and voice cues tell you what's happening. Different environments have unique pulse patterns.",
    icon: "📳"
  },
  {
    title: "Permissions",
    description: "We need access to your Camera for vision and Geolocation to remember your favorite places precisely.",
    icon: "📍"
  }
];

const OnboardingView: React.FC<OnboardingViewProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-8 text-center">
      <div className="mb-12 text-7xl">{steps[currentStep].icon}</div>
      <h2 className="text-3xl font-bold mb-4">{steps[currentStep].title}</h2>
      <p className="text-zinc-400 text-lg leading-relaxed mb-12 max-w-xs">
        {steps[currentStep].description}
      </p>
      
      <div className="flex gap-2 mb-12">
        {steps.map((_, i) => (
          <div 
            key={i} 
            className={`h-1 w-8 rounded-full transition-all ${i === currentStep ? 'bg-blue-500' : 'bg-zinc-800'}`} 
          />
        ))}
      </div>

      <button 
        onClick={handleNext}
        className="w-full max-w-xs py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl font-bold text-xl transition-all active:scale-95"
      >
        {currentStep === steps.length - 1 ? "GET STARTED" : "CONTINUE"}
      </button>
    </div>
  );
};

export default OnboardingView;
