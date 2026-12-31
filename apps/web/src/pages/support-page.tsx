import { SUPPORT_CATEGORIES, SUPPORT_EMAIL, SUPPORT_NOTICES } from '@aivo/contracts';
import { PolicyPageShell } from '../components/policy-notices.tsx';

export function SupportPage() {
  return (
    <PolicyPageShell
      title="How Can We Help?"
      subtitle="Get help with your account, workouts, nutrition tracking, and subscriptions."
    >
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">Support categories</h2>
        <div className="overflow-hidden rounded-lg border border-[#333538]">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#1a1c1f] text-white">
              <tr>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody>
              {SUPPORT_CATEGORIES.map((item) => (
                <tr key={item.category} className="border-t border-[#333538]">
                  <td className="px-4 py-3 font-medium text-white">{item.category}</td>
                  <td className="px-4 py-3 text-[#e2bfb0]">{item.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4 rounded-lg border border-[#333538] bg-[#1a1c1f] p-6">
        <h2 className="text-xl font-semibold text-white">Still Need Help?</h2>
        <p className="text-sm leading-6 text-[#e2e2e6]">
          Can&apos;t find what you&apos;re looking for? Contact our support team.
        </p>
        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="inline-flex rounded-lg bg-[#ff6b00] px-4 py-3 text-sm font-semibold text-[#572000] hover:bg-[#ffb693]"
        >
          {SUPPORT_EMAIL}
        </a>
        <div className="space-y-2 border-t border-[#333538] pt-4 text-sm leading-6 text-[#e2bfb0]">
          <p><strong className="text-white">Privacy notice:</strong> {SUPPORT_NOTICES.privacy}</p>
          <p><strong className="text-white">Medical Emergency Notice:</strong> {SUPPORT_NOTICES.emergency}</p>
          <p><strong className="text-white">Support Disclaimer:</strong> {SUPPORT_NOTICES.disclaimer}</p>
        </div>
      </section>
    </PolicyPageShell>
  );
}
