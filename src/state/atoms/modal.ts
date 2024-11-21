import { atom } from 'jotai';

type TModalAtom = {
	loginModalOpen: boolean;
};

export const modalAtom = atom<TModalAtom>({
	loginModalOpen: false,
});
