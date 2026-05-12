import type { GetServerSideProps } from 'next';
import {
	getAppCommonPageProps,
	getCommonProps,
	initServerContext,
	loadCommonData,
} from 'Lib/commonServerContext';
import type { Store } from 'redux';

import type { TOptionalMessageNamespace } from 'I18n/types';

import { wrapper } from 'Store/configureStore';
import { changePage } from 'Actions/page';

export type TLegalPolicyGsspOptions = {
	/** Dispatched after loadCommonData when set (e.g. PAGE_TYPE for analytics/chrome). */
	pageType?: string;
	includeOptionalNamespaces?: readonly TOptionalMessageNamespace[];
};

/**
 * Shared GSSP for legal / policy pages: full server bootstrap (domain config,
 * footer cities, etc.) so ClientStaticBootstrap is not required.
 */
export const createLegalPolicyGetServerSideProps = (
	options?: TLegalPolicyGsspOptions,
): GetServerSideProps =>
	wrapper.getServerSideProps((store: Store) => async ctx => {
		const context = initServerContext(ctx, store);
		await loadCommonData(context, store, {
			includeOptionalNamespaces: options?.includeOptionalNamespaces,
		});
		if (options?.pageType !== undefined) {
			store.dispatch(changePage(options.pageType));
		}
		const common = getCommonProps(context);
		return {
			props: {
				...getAppCommonPageProps(common),
				...(options?.pageType !== undefined
					? { pageType: options.pageType }
					: {}),
			},
		};
	});
