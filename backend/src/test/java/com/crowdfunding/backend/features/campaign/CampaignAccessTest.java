package com.crowdfunding.backend.features.campaign;

import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.campaign.dto.CampaignData.Access;
import com.crowdfunding.backend.features.campaign.repository.CampaignRepository;
import com.crowdfunding.backend.features.campaign.service.CampaignService;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CampaignAccessTest {
    private static CampaignService service(Access access) {
        var repository = new CampaignRepository(null) {
            @Override
            public Access access(int id, int uid, boolean lock) { return access; }
        };
        return new CampaignService(repository, null, null);
    }

    @Test
    void onlyCreatorAndAcceptedManagerCanEdit() {
        service(new Access(2,"DRAFT", false, false)).requireEditor(1, 2);
        service(new Access(2,"DRAFT", true, true)).requireEditor(1, 3);
        for (boolean teammate : new boolean[]{true, false}) {
            var campaigns = service(new Access(2,"DRAFT", false, teammate));
            assertThrows(ForbiddenException.class, () -> campaigns.requireEditor(1, 3));
        }
    }

    @Test
    void draftsArePrivateAndPublishedTiersAreLocked() {
        var drafts = service(new Access(2,"DRAFT", false, false));
        assertThrows(NotFoundException.class, () -> drafts.readable(1, null));
        var live = service(new Access(2,"LIVE", false, false));
        assertEquals("LIVE", live.readable(1, null).status());
        assertThrows(ConflictException.class, () -> live.requireEditor(1, 2));
    }
}
