import type { ComponentType, PropsWithChildren } from 'react';
import { Provider } from 'react-redux';
import mockRouter from 'next-router-mock';
import { QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor } from '@testing-library/react';

import { getPayloadLongFormContent } from 'Utils/payloadUtils';
import { queryClient } from 'Utils/queryClient';

import { configureStore } from 'Store/configureStore';

import useCSRLongform from './useCSRLongform';

jest.mock('Utils/payloadUtils');
jest.mock('next/router', () => require('next-router-mock'));

const renderHook = <TProps, TResult>(
	callback: (props: TProps) => TResult,
	options: {
		wrapper?: ComponentType<PropsWithChildren<{}>>;
		initialProps?: TProps;
	} = {},
) => {
	const { wrapper: Wrapper, initialProps } = options;
	const result: { current: TResult | undefined } = { current: undefined };

	const TestComponent = ({ hookProps }: { hookProps: TProps }) => {
		result.current = callback(hookProps);
		return null;
	};

	const ui = <TestComponent hookProps={initialProps as TProps} />;
	const renderResult = Wrapper
		? render(ui, { wrapper: Wrapper })
		: render(ui);

	return {
		result: result as { current: TResult },
		rerender: (newProps: TProps) =>
			renderResult.rerender(<TestComponent hookProps={newProps} />),
		unmount: renderResult.unmount,
	};
};

describe('hook > useCSRLongform', () => {
	const mockGetPayloadLongFormContent =
		getPayloadLongFormContent as jest.MockedFunction<
			typeof getPayloadLongFormContent
		>;

	const createWrapper = (lang = 'en') => {
		const store = configureStore({
			languageStore: {
				code: lang,
				languages: [],
			},
		});

		return ({ children }: PropsWithChildren<{}>) => (
			<QueryClientProvider client={queryClient}>
				<Provider store={store}>{children}</Provider>
			</QueryClientProvider>
		);
	};

	beforeEach(() => {
		jest.clearAllMocks();
		mockGetPayloadLongFormContent.mockResolvedValue({} as any);
		mockRouter.setCurrentUrl('/');
	});

	describe('initialization', () => {
		it('should initialize with serverLFC when provided', () => {
			const serverLFC = {
				payloadData: {
					data: {
						uid: 'test-uid',
						blocks: [{ id: '1', blockType: 'accordion' }],
					},
				},
			};

			const { result } = renderHook(
				() => useCSRLongform('test-uid', serverLFC),
				{ wrapper: createWrapper() },
			);

			expect(result.current).toEqual(serverLFC);
		});

		it('should initialize with empty object when serverLFC is empty object', async () => {
			mockGetPayloadLongFormContent.mockResolvedValue({} as any);

			const { result } = renderHook(
				() => useCSRLongform('test-uid', {}),
				{ wrapper: createWrapper() },
			);

			expect(result.current).toEqual({});
		});
	});

	describe('fetching behavior', () => {
		it('should not fetch when currentLFCUID is null', () => {
			renderHook(() => useCSRLongform(null, {}), {
				wrapper: createWrapper(),
			});

			expect(mockGetPayloadLongFormContent).not.toHaveBeenCalled();
		});

		it('should not fetch when currentLFCUID is undefined', () => {
			renderHook(() => useCSRLongform(undefined, {}), {
				wrapper: createWrapper(),
			});

			expect(mockGetPayloadLongFormContent).not.toHaveBeenCalled();
		});

		it('should not fetch when currentLFCUID is empty string', async () => {
			// Empty string is falsy but might still trigger fetch, so we mock it
			mockGetPayloadLongFormContent.mockResolvedValue({} as any);

			renderHook(() => useCSRLongform('', {}), {
				wrapper: createWrapper(),
			});

			// Empty string is truthy enough to trigger fetch in JavaScript
			// The hook checks !currentLFCUID which treats '' as falsy
			expect(mockGetPayloadLongFormContent).not.toHaveBeenCalled();
		});

		it('should not fetch when serverLFC uid matches currentLFCUID', () => {
			const serverLFC = {
				payloadData: {
					data: {
						uid: 'matching-uid',
						blocks: [],
					},
				},
			};

			renderHook(() => useCSRLongform('matching-uid', serverLFC), {
				wrapper: createWrapper(),
			});

			expect(mockGetPayloadLongFormContent).not.toHaveBeenCalled();
		});

		it('should fetch when currentLFCUID differs from serverLFC uid', async () => {
			const serverLFC = {
				payloadData: {
					data: {
						uid: 'old-uid',
						blocks: [],
					},
				},
			};

			const newContent = {
				payloadData: {
					data: {
						uid: 'new-uid',
						blocks: [{ id: '1', blockType: 'card' }],
					},
				},
			};

			mockGetPayloadLongFormContent.mockResolvedValue(newContent);

			renderHook(() => useCSRLongform('new-uid', serverLFC), {
				wrapper: createWrapper(),
			});

			await waitFor(() => {
				expect(mockGetPayloadLongFormContent).toHaveBeenCalledWith({
					uid: 'new-uid',
					draft: false,
					lang: 'en',
				});
			});
		});

		it('should fetch when serverLFC is empty and currentLFCUID is provided', async () => {
			const newContent = {
				payloadData: {
					data: {
						uid: 'fresh-uid',
						blocks: [],
					},
				},
			};

			mockGetPayloadLongFormContent.mockResolvedValue(newContent);

			renderHook(() => useCSRLongform('fresh-uid', {}), {
				wrapper: createWrapper(),
			});

			await waitFor(() => {
				expect(mockGetPayloadLongFormContent).toHaveBeenCalledWith({
					uid: 'fresh-uid',
					draft: false,
					lang: 'en',
				});
			});
		});

		it('should fetch when serverLFC is null and currentLFCUID is provided', async () => {
			const newContent = {
				payloadData: {
					data: {
						uid: 'null-server-uid',
						blocks: [],
					},
				},
			};

			mockGetPayloadLongFormContent.mockResolvedValue(newContent);

			renderHook(() => useCSRLongform('null-server-uid', null), {
				wrapper: createWrapper(),
			});

			await waitFor(() => {
				expect(mockGetPayloadLongFormContent).toHaveBeenCalled();
			});
		});
	});

	describe('query parameters', () => {
		it('should pass draft=true when payloadPreview query param is set', async () => {
			mockRouter.push('/?payloadPreview=true');

			const newContent = {
				payloadData: {
					data: {
						uid: 'preview-uid',
						blocks: [],
					},
				},
			};

			mockGetPayloadLongFormContent.mockResolvedValue(newContent);

			renderHook(() => useCSRLongform('preview-uid', {}), {
				wrapper: createWrapper(),
			});

			await waitFor(() => {
				expect(mockGetPayloadLongFormContent).toHaveBeenCalledWith({
					uid: 'preview-uid',
					draft: true,
					lang: 'en',
				});
			});
		});

		it('should pass draft=false when payloadPreview query param is not set', async () => {
			mockRouter.push('/');

			const newContent = {
				payloadData: {
					data: {
						uid: 'no-preview-uid',
						blocks: [],
					},
				},
			};

			mockGetPayloadLongFormContent.mockResolvedValue(newContent);

			renderHook(() => useCSRLongform('no-preview-uid', {}), {
				wrapper: createWrapper(),
			});

			await waitFor(() => {
				expect(mockGetPayloadLongFormContent).toHaveBeenCalledWith({
					uid: 'no-preview-uid',
					draft: false,
					lang: 'en',
				});
			});
		});

		it('should pass lang from query params', async () => {
			mockRouter.push('/?lang=es');

			const newContent = {
				payloadData: {
					data: {
						uid: 'spanish-uid',
						blocks: [],
					},
				},
			};

			mockGetPayloadLongFormContent.mockResolvedValue(newContent);

			renderHook(() => useCSRLongform('spanish-uid', {}), {
				wrapper: createWrapper('es'),
			});

			await waitFor(() => {
				expect(mockGetPayloadLongFormContent).toHaveBeenCalledWith({
					uid: 'spanish-uid',
					draft: false,
					lang: 'es',
				});
			});
		});

		it('should pass both draft and lang when both query params are set', async () => {
			mockRouter.push('/?lang=fr&payloadPreview=1');

			const newContent = {
				payloadData: {
					data: {
						uid: 'french-preview-uid',
						blocks: [],
					},
				},
			};

			mockGetPayloadLongFormContent.mockResolvedValueOnce(newContent);

			renderHook(() => useCSRLongform('french-preview-uid', {}), {
				wrapper: createWrapper('fr'),
			});

			await waitFor(() => {
				expect(mockGetPayloadLongFormContent).toHaveBeenCalledWith({
					uid: 'french-preview-uid',
					draft: true,
					lang: 'fr',
				});
			});
		});

		it('should handle different language codes from query params', async () => {
			const languages = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'ko'];

			for (const lang of languages) {
				jest.clearAllMocks();
				mockRouter.push(`/?lang=${lang}`);

				const newContent = {
					payloadData: {
						data: {
							uid: `${lang}-uid`,
							blocks: [],
						},
					},
				};

				mockGetPayloadLongFormContent.mockResolvedValue(newContent);

				renderHook(() => useCSRLongform(`${lang}-uid`, {}), {
					wrapper: createWrapper(lang),
				});

				await waitFor(() => {
					expect(mockGetPayloadLongFormContent).toHaveBeenCalledWith({
						uid: `${lang}-uid`,
						draft: false,
						lang,
					});
				});
			}
		});
	});

	describe('return value', () => {
		it('should return empty object when payloadData uid does not match currentLFCUID', async () => {
			const newContent = {
				payloadData: {
					data: {
						uid: 'different-uid',
						blocks: [],
					},
				},
			};

			mockGetPayloadLongFormContent.mockResolvedValue(newContent);

			const { result } = renderHook(
				() => useCSRLongform('expected-uid', {}),
				{ wrapper: createWrapper() },
			);

			await waitFor(() => {
				expect(result.current).toEqual({});
			});
		});

		it('should return serverLFC when it matches currentLFCUID', () => {
			const serverLFC = {
				payloadData: {
					data: {
						uid: 'server-match-uid',
						blocks: [{ id: '1', blockType: 'richtext-block' }],
					},
				},
			};

			const { result } = renderHook(
				() => useCSRLongform('server-match-uid', serverLFC),
				{ wrapper: createWrapper() },
			);

			expect(result.current).toEqual(serverLFC);
		});

		it('should return empty object when serverLFC uid does not match currentLFCUID', async () => {
			const serverLFC = {
				payloadData: {
					data: {
						uid: 'old-server-uid',
						blocks: [],
					},
				},
			};

			mockGetPayloadLongFormContent.mockResolvedValue({} as any);

			const { result } = renderHook(
				() => useCSRLongform('new-different-uid', serverLFC),
				{ wrapper: createWrapper() },
			);

			// Initially returns empty because UIDs don't match
			expect(result.current).toEqual({});
		});
	});

	describe('edge cases', () => {
		it('should handle error response from getPayloadLongFormContent', async () => {
			const errorResponse = { error: new Error('Fetch failed') };

			mockGetPayloadLongFormContent.mockResolvedValue(errorResponse);

			const { result } = renderHook(
				() => useCSRLongform('error-uid', {}),
				{ wrapper: createWrapper() },
			);

			await waitFor(() => {
				// Hook receives the error response but returns empty object because uid doesn't match
				expect(result.current).toEqual({});
			});
		});

		it('should handle serverLFC without payloadData', async () => {
			const serverLFC = { someOtherData: 'data' };

			mockGetPayloadLongFormContent.mockResolvedValue({} as any);

			const { result } = renderHook(
				() => useCSRLongform('test-uid', serverLFC as any),
				{ wrapper: createWrapper() },
			);

			expect(result.current).toEqual({});
		});

		it('should handle serverLFC with null payloadData', async () => {
			const serverLFC = { payloadData: null };

			mockGetPayloadLongFormContent.mockResolvedValue({} as any);

			const { result } = renderHook(
				() => useCSRLongform('test-uid', serverLFC as any),
				{ wrapper: createWrapper() },
			);

			expect(result.current).toEqual({});
		});

		it('should handle serverLFC with payloadData but no data', async () => {
			const serverLFC = { payloadData: {} };

			mockGetPayloadLongFormContent.mockResolvedValue({} as any);

			const { result } = renderHook(
				() => useCSRLongform('test-uid', serverLFC as any),
				{ wrapper: createWrapper() },
			);

			expect(result.current).toEqual({});
		});

		it('should handle fetched content without payloadData', async () => {
			const invalidContent = { someData: 'value' };

			mockGetPayloadLongFormContent.mockResolvedValue(
				invalidContent as any,
			);

			const { result } = renderHook(
				() => useCSRLongform('invalid-uid', {}),
				{ wrapper: createWrapper() },
			);

			await waitFor(() => {
				expect(result.current).toEqual({});
			});
		});

		it('should handle empty response from getPayloadLongFormContent', async () => {
			mockGetPayloadLongFormContent.mockResolvedValue({} as any);

			const { result } = renderHook(
				() => useCSRLongform('empty-uid', {}),
				{ wrapper: createWrapper() },
			);

			await waitFor(() => {
				expect(result.current).toEqual({});
			});
		});

		it('should handle null response from getPayloadLongFormContent', async () => {
			mockGetPayloadLongFormContent.mockResolvedValue(null as any);

			const { result } = renderHook(
				() => useCSRLongform('null-uid', {}),
				{ wrapper: createWrapper() },
			);

			await waitFor(() => {
				expect(result.current).toEqual({});
			});
		});
	});

	describe('state updates', () => {
		it('should maintain state when currentLFCUID is falsy', () => {
			const serverLFC = {
				payloadData: { data: { uid: 'server-uid', blocks: [] } },
			};

			const { result, rerender } = renderHook(
				({ uid, server }) => useCSRLongform(uid, server),
				{
					initialProps: { uid: null as any, server: serverLFC },
					wrapper: createWrapper(),
				},
			);

			expect(result.current).toEqual({});
			expect(mockGetPayloadLongFormContent).not.toHaveBeenCalled();

			rerender({ uid: null as any, server: serverLFC });

			expect(mockGetPayloadLongFormContent).not.toHaveBeenCalled();
		});
	});
});
