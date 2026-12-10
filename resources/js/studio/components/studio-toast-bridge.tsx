
import { useEffect } from 'react';
import { toast } from 'sonner';
import { STUDIO_TOAST_EVENT, type StudioToastDetail } from '@/studio-patterns/communication/toast';

export function StudioToastBridge() {
    useEffect(function () {
        const handler = function (event: Event) {
            const detail = (event as CustomEvent<StudioToastDetail>).detail;
            if (!detail || !detail.title) return;
            if (detail.variant === 'success') toast.success(detail.title, { description: detail.description });
            else if (detail.variant === 'error') toast.error(detail.title, { description: detail.description });
            else if (detail.variant === 'info') toast.info(detail.title, { description: detail.description });
            else toast(detail.title, { description: detail.description });
        };
        window.addEventListener(STUDIO_TOAST_EVENT, handler);
        return function () { window.removeEventListener(STUDIO_TOAST_EVENT, handler); };
    }, []);
    return null;
}
