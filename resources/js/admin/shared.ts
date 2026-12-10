
export type Account = {
    id: number;
    name: string;
    email: string;
    timezone?: string;
    suspended_at?: string | null;
    email_verified_at?: string | null;
    created_at?: string;
};

export type SharedProps = {
    name: string;
    user: Account | null;
    abilities: Record<string, boolean>;
    references?: boolean;
    assignRoles?: boolean;
    flash?: { status?: string | null };
};
