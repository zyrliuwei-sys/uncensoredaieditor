import { grokPricingPlans } from '@/lib/grok-pricing-plans';
import { m } from '@/paraglide/messages.js';
import type { ImageGenerationPaywallCopy } from '@/components/image-generation-paywall';

export function imageGenerationPaywallCopy(): ImageGenerationPaywallCopy {
  const names = {
    essentials: m['landing.pricing.essentials'](),
    studio: m['landing.pricing.studio'](),
    production: m['landing.pricing.production'](),
  };
  return {
    creditPaywallTitle: m['proactiv.video.studio.credit_paywall.title'](),
    creditPaywallDescription:
      m['proactiv.video.studio.credit_paywall.description'](),
    checkoutFailedMessage:
      m['proactiv.video.studio.credit_paywall.checkout_failed'](),
    monthlyPlanOptions: (Object.keys(names) as (keyof typeof names)[]).map(
      (key) => {
        const plan = grokPricingPlans[key].monthly;
        return {
          productId: plan.productId,
          price: plan.priceInCents / 100,
          planName: names[key],
          creditsLabel: m['landing.pricing.feature_credits']({
            credits: plan.credits.toLocaleString('en-US'),
          }),
          billingLabel: m['proactiv.pricing.monthly'](),
        };
      }
    ),
  };
}
