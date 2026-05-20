import { useState } from "react";
import { Calculator, Wallet } from "lucide-react";
import { calculateEMI, formatPrice } from "@/lib/seo";

interface EMICalculatorProps {
  price: number;
}

export default function EMICalculator({ price }: EMICalculatorProps) {
  const [downPayment, setDownPayment] = useState(Math.round(price * 0.2));
  const [interestRate, setInterestRate] = useState(9.5);
  const [tenure, setTenure] = useState(5);

  const emi = calculateEMI(price, interestRate, tenure);
  const totalPayable = emi * tenure * 12;
  const totalInterest = totalPayable - (price - downPayment);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center"><Calculator className="w-4 h-4 text-[#F97316]" /></div>
        <h3 className="font-semibold text-gray-900 text-sm">EMI Calculator</h3>
      </div>

      <div className="space-y-4 mb-4">
        <div>
          <div className="flex justify-between mb-1"><label className="text-xs text-gray-500">Down Payment</label><span className="text-xs font-semibold text-gray-900">{formatPrice(downPayment)}</span></div>
          <input type="range" min={Math.round(price * 0.1)} max={Math.round(price * 0.5)} value={downPayment} onChange={e => setDownPayment(Number(e.target.value))} className="w-full accent-[#F97316]" />
        </div>
        <div>
          <div className="flex justify-between mb-1"><label className="text-xs text-gray-500">Interest Rate</label><span className="text-xs font-semibold text-gray-900">{interestRate}%</span></div>
          <input type="range" min={7} max={16} step={0.5} value={interestRate} onChange={e => setInterestRate(Number(e.target.value))} className="w-full accent-[#F97316]" />
        </div>
        <div>
          <div className="flex justify-between mb-1"><label className="text-xs text-gray-500">Loan Tenure</label><span className="text-xs font-semibold text-gray-900">{tenure} Years</span></div>
          <input type="range" min={1} max={7} value={tenure} onChange={e => setTenure(Number(e.target.value))} className="w-full accent-[#F97316]" />
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-500">Monthly EMI</span>
          <span className="text-lg font-bold text-[#F97316]">{formatPrice(emi)}<span className="text-xs font-normal text-gray-500">/mo</span></span>
        </div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-gray-500">Total Interest</span>
          <span className="text-xs font-medium text-gray-700">{formatPrice(totalInterest)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Total Payable</span>
          <span className="text-xs font-medium text-gray-700">{formatPrice(totalPayable)}</span>
        </div>
      </div>

      <p className="text-[10px] text-gray-400 mt-3 leading-relaxed">*EMI is indicative. Final EMI depends on bank eligibility, credit score, and loan terms. Contact our loan partners for exact rates.</p>
    </div>
  );
}
