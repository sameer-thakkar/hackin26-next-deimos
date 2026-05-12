import type { GetServerSideProps } from 'next';
import TokenHandler from 'pages/api/login/token';

// Redirect /:lang/api/login/token → /api/login/token preserving query params.
// This prevents Next.js from attempting static prerender of an API handler.
export const getServerSideProps: GetServerSideProps = async ({ query }) => {
	const { lang: _lang, ...rest } = query as Record<string, string>;
	const qs = new URLSearchParams(rest).toString();
	return {
		redirect: {
			destination: `/api/login/token${qs ? `?${qs}` : ''}`,
			permanent: false,
		},
	};
};

export default TokenHandler;
