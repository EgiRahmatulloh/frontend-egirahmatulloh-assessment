import React from 'react';

interface CheckoutStepsProps {
  currentStep: 'Keranjang' | 'Informasi' | 'Pembayaran' | 'Konfirmasi';
}

const steps = ['Keranjang', 'Informasi', 'Pembayaran', 'Konfirmasi'];

const CheckoutSteps: React.FC<CheckoutStepsProps> = ({ currentStep }) => {
  const activeStepIndex = steps.indexOf(currentStep);
  const progressWidth = activeStepIndex > 0 ? `${(activeStepIndex / (steps.length - 1)) * 100}%` : '0%';
  
  return (
    <div className="bg-white rounded-2xl p-5 shadow-lg">
      <div className="relative flex justify-between items-center">
        {/* Background line */}
        <div className="absolute top-5 left-0 w-full h-0.5 bg-gray-200 transform -translate-y-1/2"></div>
        {/* Progress line */}
        <div 
          className="absolute top-5 left-0 h-0.5 bg-green-500 transform -translate-y-1/2 transition-all duration-500" 
          style={{ width: progressWidth }}
        ></div>
        
        {steps.map((step, index) => {
          const isCompleted = index < activeStepIndex;
          const isActive = index === activeStepIndex;
          return (
            <div key={step} className="z-10 flex flex-col items-center w-1/4">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold mb-2 transition-colors ${
                  isCompleted
                    ? 'bg-green-500 text-white'
                    : isActive
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-100 text-indigo-600'
                }`}
              >
                {isCompleted ? '✓' : index + 1}
              </div>
              <div
                className={`text-sm text-center ${
                  isActive ? 'text-indigo-600 font-semibold' : 'text-gray-500'
                }`}
              >
                {step}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CheckoutSteps;
