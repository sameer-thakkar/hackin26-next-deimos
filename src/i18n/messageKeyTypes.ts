/* eslint-disable-next-line import/extensions */
import type en from './messages/en.json';

type TJoin<K extends string, P extends string> = `${K}.${P}`;

type TObjectKeys<T> = Extract<keyof T, string>;

type TChildPaths<T> = TMessagePathInternal<T> extends infer ChildPath
	? ChildPath extends string
		? ChildPath
		: never
	: never;

type TStringChildPaths<T> = TStringKeyPathInternal<T> extends infer ChildPath
	? ChildPath extends string
		? ChildPath
		: never
	: never;

/**
 * Treat plain objects as traversable message dictionaries, but stop recursion
 * at arrays and primitive leaf values.
 */
type TIsRecord<T> = T extends object
	? T extends readonly unknown[]
		? false
		: true
	: false;

/**
 * All valid dot paths in the catalog, including paths that point to nested
 * objects. Example: `BOOKING_PAGE_TIME` and `BOOKING_PAGE_TIME.HOUR`.
 */
type TMessagePathInternal<T> = TIsRecord<T> extends true
	? {
			[K in TObjectKeys<T>]:
				| K
				| (TChildPaths<T[K]> extends infer ChildPath
						? ChildPath extends string
							? TJoin<K, ChildPath>
							: never
						: never);
	  }[TObjectKeys<T>]
	: never;

/**
 * Dot paths whose final value is a string template. These are the only keys
 * accepted by `intl.t` and template-format helpers.
 */
type TStringKeyPathInternal<T> = TIsRecord<T> extends true
	? {
			[K in TObjectKeys<T>]: T[K] extends string
				? K
				: TStringChildPaths<T[K]> extends infer ChildPath
				? ChildPath extends string
					? TJoin<K, ChildPath>
					: never
				: never;
	  }[TObjectKeys<T>]
	: never;

export type TReferenceIntlMessages = typeof en;

export type TIntlMessagePath<
	TMessages extends object = TReferenceIntlMessages,
> = TMessagePathInternal<TMessages>;

export type TIntlMessageKey<TMessages extends object = TReferenceIntlMessages> =
	TStringKeyPathInternal<TMessages>;
