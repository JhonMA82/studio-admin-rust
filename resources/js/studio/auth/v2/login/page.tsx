import { AuthPanel } from '../auth-panel';
import Link from '@/studio/lib/link';

import { Globe } from 'lucide-react';

import { APP_CONFIG } from '@/studio/config/app-config';

import { LoginForm } from '../../_components/login-form';
import { GoogleButton } from '../../_components/social-auth/google-button';

export default function LoginV2() {
    return (
        <>
            <AuthPanel title="Login to your account" description="Please enter your details to login.">
                <GoogleButton className="w-full" />
                <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
                    <span className="bg-background text-muted-foreground relative z-10 px-2">Or continue with</span>
                </div>
                <LoginForm />
            </AuthPanel>

            <div className="absolute top-5 flex w-full justify-end px-10">
                <div className="text-muted-foreground text-sm">
                    Don&apos;t have an account?{' '}
                    <Link prefetch={false} className="text-foreground" href="register">
                        Register
                    </Link>
                </div>
            </div>

            <div className="absolute bottom-5 flex w-full justify-between px-10">
                <div className="text-sm">{APP_CONFIG.copyright}</div>
                <div className="flex items-center gap-1 text-sm">
                    <Globe className="text-muted-foreground size-4" />
                    ENG
                </div>
            </div>
        </>
    );
}
