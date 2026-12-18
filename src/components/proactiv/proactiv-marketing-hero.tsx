import { useState } from 'react';
import { toast } from 'sonner';

import { useRouter } from '@/core/i18n/navigation';
import { grokImagineImageReservationCredits } from '@/lib/retail-pricing';
import { useGenerationAccess } from '@/hooks/use-generation-access';
import {
  ImageGenerationPaywall,
  type ImageGenerationPaywallCopy,
} from '@/components/image-generation-paywall';
import {
  ProactivHeroComposer,
  type ProactivHeroComposerLabels,
} from '@/components/proactiv/proactiv-hero-composer';
import { ProactivHeroStream } from '@/components/proactiv/proactiv-hero-stream';

export interface ProactivMarketingHeroProps {
  eyebrow?: string;
  ctaLabel?: string;
  description?: string;
  motionStatement?: readonly string[];
  openEditorLabel?: string;
  title?: string;
  composerLabels?: ProactivHeroComposerLabels;
  paywallCopy: ImageGenerationPaywallCopy;
}

/** Marketing hero retained for the homepage; the text-to-video workspace lives on its own route. */
export function ProactivMarketingHero({
  paywallCopy,
  eyebrow = 'Motion direction, without the production overhead',
  ctaLabel,
  description = 'Automate Campaigns, Engage Audiences, and Boost Lead Generation with Our All-in-One Marketing Solution',
  motionStatement = ['Direct', 'every', 'movement.', 'Make', 'it yours.'],
  openEditorLabel = 'Open editor',
  title = 'Direct Every Frame with uncensored ai',
  composerLabels = {
    addReference: 'Add reference',
    aspectRatio: 'Aspect ratio',
    avatar: 'Avatar',
    duration: 'Duration',
    durationLoading: 'Checking',
    durationPending: 'Awaiting video',
    durationUnavailable: 'Unavailable',
    durationUnsupported: 'Use a 3-10s video',
    generate: 'Generate',
    generated: 'Ready',
    image: 'Image',
    imageModel: 'Grok Imagine 2.0 · Edit',
    model: 'Grok Imagine Image 2.0',
    placeholder: 'Describe the scene you imagine...',
    product: 'Product',
    removeAttachment: 'Remove attachment',
    resolution: 'Clarity',
    textModel: 'Grok Imagine 2.0 · Text',
    video: 'Video',
    videoModel: 'Motion Studio Video',
  },
}: ProactivMarketingHeroProps) {
  const router = useRouter();
  const { checkAccess, isCheckingAccess } = useGenerationAccess();
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [paywallPrompt, setPaywallPrompt] = useState('');

  return (
    <section className="relative bg-[#fff8fa] text-[#15202b]">
      <ProactivHeroStream
        eyebrow={eyebrow}
        className="h-[86dvh] min-h-[600px] [&>div:last-child>h2]:!leading-[1.04]"
        title={title}
        description={description}
        ctaLabel={ctaLabel}
        motionStatement={motionStatement}
      />
      <div className="relative bg-[#fff8fa] px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto flex w-full max-w-[1440px] justify-center">
          <ProactivHeroComposer
            allowVideoMode={false}
            compactAction
            labels={{ ...composerLabels, generate: openEditorLabel }}
            requireReferences={false}
            isGenerating={isCheckingAccess}
            onGenerate={async (values) => {
              try {
                const allowed = await checkAccess(
                  grokImagineImageReservationCredits({
                    imageCount: values.batchSize,
                    inputImageCount: values.references.filter(
                      (reference) => reference.type === 'image'
                    ).length,
                    quality: 'medium',
                    resolution: values.resolution,
                  })
                );
                if (!allowed) {
                  setPaywallPrompt(values.prompt);
                  setIsPaywallOpen(true);
                  return false;
                }
                router.push(
                  `/text-to-image?${new URLSearchParams({ prompt: values.prompt })}`
                );
                return true;
              } catch (error) {
                toast.error(
                  error instanceof Error
                    ? error.message
                    : paywallCopy.checkoutFailedMessage
                );
                return false;
              }
            }}
          />
        </div>
      </div>
      <ImageGenerationPaywall
        open={isPaywallOpen}
        onOpenChange={setIsPaywallOpen}
        prompt={paywallPrompt}
        copy={paywallCopy}
      />
    </section>
  );
}
