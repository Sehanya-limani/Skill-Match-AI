import { PageShell, UiCard } from "../components/Layout";
import { AuthPanel } from "../components/auth/AuthPanel";
import { HeroVisual3D } from "../components/HeroVisual3D";
import { SplitLayout } from "../components/Layout";

export function LoginPage() {
  return (
    <PageShell initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="!pb-16">
      <SplitLayout
        main={
          <UiCard strong padding="lg" className="corner-frame">
            <p className="eyebrow">Member access</p>
            <h1 className="heading-page mt-3">Welcome to SkillMatch AI</h1>
            <p className="body-lg mt-3 max-w-xl">
              Sign in or create an account to post updates, manage your profile, apply to jobs, and open your role workspace.
            </p>
            <div className="mt-8 hidden md:block">
              <HeroVisual3D />
            </div>
          </UiCard>
        }
        side={<AuthPanel redirectTo="/" />}
      />
    </PageShell>
  );
}
