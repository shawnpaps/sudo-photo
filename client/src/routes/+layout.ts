import { createSupabaseLoadClient } from '$lib/supabase.js';
import type { LayoutLoad } from './$types.js';

export const load: LayoutLoad = async (event) => {
	const supabase = createSupabaseLoadClient(event);
	const {
		data: { session }
	} = await supabase.auth.getSession();

	return {
		session,
		supabase
	};
};
