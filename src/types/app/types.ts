import type { ComponentType } from 'react';
import type { NextComponentType } from 'next';
import type { BaseRouter } from 'next/dist/shared/lib/router/router';
import type { Store } from 'redux';
import type { TStoreState } from 'Zustand/type';

import type { getLocationObjectFromRouter } from 'Utils/urlUtils';
import type { TIntlMessages } from 'I18n/types';

export type TAppDispatch = Store['dispatch'] & ((action: unknown) => unknown);

export type TAppLocation = ReturnType<typeof getLocationObjectFromRouter> &
	Pick<BaseRouter, 'route' | 'basePath' | 'isLocaleDomain'>;

export type TAppDimensionProps = {
	host: string;
	cookies: Record<string, string>;
	deviceType: string;
};

export type TAppPageProps = Record<string, unknown> & {
	initialQuery?: Record<string, any>;
	zStore?: Partial<TStoreState>;
	messages?: TIntlMessages;
	lang?: string;
	deviceType?: string;
	isBot?: boolean;
	host?: string;
	isCookieBannerShown?: boolean;
	clientCookies?: Record<string, string>;
	statusCode?: number;
};

export type TAppElementsProps = {
	store: Store;
	Component: NextComponentType & ComponentType<Record<string, unknown>>;
	pageProps: TAppPageProps;
	err?: Error;
};
