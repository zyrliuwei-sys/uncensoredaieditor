import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useSession } from '@/core/auth/client';
import { useRouter } from '@/core/i18n/navigation';
import { apiPost } from '@/lib/api-client';
import { PaymentProviderModal } from '@/components/payment-provider-modal';

export interface ImageGenerationPaywallCopy {
  creditPaywallTitle: string;
  creditPaywallDescription: string;
  checkoutFailedMessage: string;
  monthlyPlanOptions: readonly {
    productId: string;
    price: number;
    planName: string;
    creditsLabel: string;
    billingLabel?: string;
  }[];
}

export function ImageGenerationPaywall({
  open,
  onOpenChange,
  prompt,
  copy,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prompt: string;
  copy: ImageGenerationPaywallCopy;
}) {
  const { data: session, isPending: isSessionPending } = useSession();
  const router = useRouter();
  const [productId, setProductId] = useState(
    () => copy.monthlyPlanOptions[0]?.productId ?? 'starter_monthly'
  );
  const editorUrl = `/text-to-image?${new URLSearchParams({ prompt })}`;
  const checkout = useMutation({
    mutationFn: () =>
      apiPost<{ checkout_url?: string }>('/api/payment/checkout', {
        product_id: productId,
        payment_provider: 'paypal',
        redirect: editorUrl,
      }),
    onSuccess: (data) => {
      if (data.checkout_url) window.location.assign(data.checkout_url);
      else toast.error(copy.checkoutFailedMessage);
    },
    onError: (error: Error) =>
      toast.error(error.message || copy.checkoutFailedMessage),
  });

  return (
    <PaymentProviderModal
      open={open}
      onOpenChange={onOpenChange}
      providers={['paypal']}
      loadingProvider={checkout.isPending || isSessionPending ? 'paypal' : null}
      onSelect={() => {
        if (!session?.user) {
          const callbackUrl = `${editorUrl}&paywall=1`;
          router.push(`/sign-in?${new URLSearchParams({ callbackUrl })}`);
          return;
        }
        checkout.mutate();
      }}
      title={copy.creditPaywallTitle}
      description={copy.creditPaywallDescription}
      priceOptions={copy.monthlyPlanOptions.map((option) => ({
        ...option,
        id: option.productId,
      }))}
      selectedPriceOptionId={productId}
      onSelectPriceOption={setProductId}
    />
  );
}
