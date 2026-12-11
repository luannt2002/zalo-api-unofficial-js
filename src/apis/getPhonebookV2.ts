import { ZaloApiError } from "../Errors/ZaloApiError.js";
import { apiFactory } from "../utils.js";

export type GetPhonebookV2Response = {
    version: number;
    phonebook: Record<string, string>;
};

export const getPhonebookV2Factory = apiFactory<GetPhonebookV2Response>()((api, _, utils) => {
    const serviceURL = utils.makeURL(`${api.zpwServiceMap.profile[0]}/api/social/friend/phonebook/v2`);

    /**
     * Get synced phonebook contact names (v2)
     *
     * Uses Zalo Web's `/api/social/friend/phonebook/v2` endpoint (cmd 12428).
     * Pass `phonebookVersion = 0` to fetch the full phonebook map (`userId -> contactName`),
     * or pass the previously returned `version` for incremental checks.
     *
     * @param phonebookVersion Last known phonebook version (default: 0)
     * @param src Optional trigger source query parameter (appended as `&src=` when > 0)
     *
     * @throws {ZaloApiError}
     */
    return async function getPhonebookV2(phonebookVersion: number = 0, src?: number) {
        const params = {
            phonebook_version: phonebookVersion,
        };

        const encryptedParams = utils.encodeAES(JSON.stringify(params));
        if (!encryptedParams) throw new ZaloApiError("Failed to encrypt params");

        const query: Record<string, string | number> = { params: encryptedParams };
        if (src && src > 0) {
            query.src = src;
        }

        const response = await utils.request(utils.makeURL(serviceURL, query), {
            method: "GET",
        });

        return utils.resolve(response);
    };
});
