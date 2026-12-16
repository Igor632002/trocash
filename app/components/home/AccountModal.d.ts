import type { ReactElement } from "react";

type AccountModalProps = {
  copy?: Record<string, string>;
  user?: { id?: string; email?: string } | null;
  offers?: Array<{ owner_id?: string }> | null;
  offersError?: string;
  router?: { push: (href: string) => void };
  accountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
  setWishlistOpen?: (open: boolean) => void;
  setWishlistReturnTo?: (value: string | null) => void;
  setHeroActive?: (value: unknown) => void;
};

declare function AccountModal(props: AccountModalProps): ReactElement | null;

export default AccountModal;
