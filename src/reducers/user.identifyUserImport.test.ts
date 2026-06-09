/**
 * Guards against analytics ↔ SmartLook ↔ store circular imports that left
 * `identifyUser` undefined when the user reducer ran during client navigation.
 */
import { ActionTypes } from 'Actions/actions';

jest.mock('Utils/deferUtils', () => ({
	__esModule: true,
	default: (fn: () => void) => fn(),
}));

jest.mock('Utils/smartLookUtils', () => ({
	...jest.requireActual<typeof import('Utils/smartLookUtils')>(
		'Utils/smartLookUtils',
	),
	identifySmartLookUser: jest.fn(),
}));

describe('identifyUser import safety', () => {
	it('exports identifyUser when loaded through the user reducer module graph', () => {
		jest.isolateModules(() => {
			const { identifyUser } =
				require('Utils/analytics') as typeof import('Utils/analytics');
			const { userStore } =
				require('Reducers/user') as typeof import('Reducers/user');

			expect(typeof identifyUser).toBe('function');
			expect(typeof userStore).toBe('function');

			expect(() =>
				userStore(
					{ attributes: {} },
					{
						type: ActionTypes.UPDATE_USER_ATTRIBUTES,
						attributes: {
							email: 'test@example.com',
							userId: '123',
							name: 'Test',
						},
					},
				),
			).not.toThrow();
		});
	});
});
