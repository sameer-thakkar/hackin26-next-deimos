import React, { type ComponentType } from 'react';
import dynamic from 'next/dynamic';

import type { HttpError } from 'Server/errors';

const Error = dynamic(
	() => import(/* webpackChunkName: "error-page" */ 'pages/_error'),
);

/**
 * Props that the HOC expects for error handling
 */
export interface WithPageErrorProps {
	error?: HttpError | Error | null;
	statusCode?: number;
}

/**
 * Higher-Order Component that wraps a page component to handle error states.
 * If `error` is present in props OR `statusCode` is >= 400, it renders the Error page
 * instead of the wrapped component.
 *
 * @example
 * // For functional components
 * const MyPage = (props: MyPageProps) => { ... };
 * export default withPageError(MyPage);
 *
 * @example
 * // For class components
 * class MyPage extends React.Component { ... }
 * export default withPageError(MyPage);
 */
const withPageError = <P extends WithPageErrorProps>(
	PageComponent: ComponentType<P>,
) => {
	const WrappedComponent = (props: P) => {
		const { error, statusCode } = props;

		// Check for explicit error OR error status code (>= 400)
		const hasError =
			error || (statusCode !== undefined && statusCode >= 400);

		if (hasError) {
			return <Error statusCode={statusCode} error={error} />;
		}

		return <PageComponent {...props} />;
	};

	// Preserve the original component's displayName for debugging
	const displayName =
		PageComponent.displayName || PageComponent.name || 'Component';
	WrappedComponent.displayName = `withPageError(${displayName})`;

	// Copy over static properties like getInitialProps
	if ('getInitialProps' in PageComponent) {
		(WrappedComponent as any).getInitialProps = (
			PageComponent as any
		).getInitialProps;
	}

	return WrappedComponent;
};

export default withPageError;
