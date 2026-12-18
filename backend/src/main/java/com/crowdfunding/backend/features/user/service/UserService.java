package com.crowdfunding.backend.features.user.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.user.dto.request.UpdateAddressRequest;
import com.crowdfunding.backend.features.user.dto.request.UpdateBioRequest;
import com.crowdfunding.backend.features.user.dto.request.UpdateProfileRequest;
import com.crowdfunding.backend.features.user.dto.response.MeResponse;
import com.crowdfunding.backend.features.user.model.Profile;
import com.crowdfunding.backend.features.user.repository.UserRepository;
import java.util.Objects;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public MeResponse getMe(int userId) {
        Profile profile = userRepository.findProfile(userId)
                .orElseThrow(() -> new NotFoundException("USER_NOT_FOUND", "User not found"));
        return toResponse(profile);
    }

    @Transactional
    public MeResponse updateProfile(int userId, UpdateProfileRequest request) {
        userRepository.updateProfile(userId, request.fullName().trim(), blankToNull(request.phoneNumber()));
        return getMe(userId);
    }

    @Transactional
    public MeResponse updateAddress(int userId, UpdateAddressRequest request) {
        String street = blankToNull(request.street());
        String city = blankToNull(request.city());
        String postalCode = blankToNull(request.postalCode());
        String country = blankToNull(request.country());
        long filled = Stream.of(street, city, postalCode, country).filter(Objects::nonNull).count();
        if (filled != 0 && filled != 4) {
            throw new BadRequestException("ADDRESS_INCOMPLETE",
                    "Fill in street, city, postal code and country, or leave all empty");
        }
        if (userRepository.updateAddress(userId, street, city, postalCode, country) == 0) {
            throw new BusinessRuleException("NOT_A_BACKER", "Only backers have an address");
        }
        return getMe(userId);
    }

    @Transactional
    public MeResponse updateBio(int userId, UpdateBioRequest request) {
        if (userRepository.updateBio(userId, blankToNull(request.bio())) == 0) {
            throw new BusinessRuleException("NOT_A_CREATOR",
                    "You become a creator when you start your first campaign");
        }
        return getMe(userId);
    }

    /** For the campaign feature: makes the member a creator when they start their first campaign. */
    @Transactional
    public void ensureCreator(int memberId) {
        userRepository.insertCreatorIfMissing(memberId);
    }

    /** S2, for the pledge feature: the backer's account must be active. */
    @Transactional(readOnly = true)
    public void requireActiveBacker(int userId) {
        if (!userRepository.isActiveBacker(userId)) {
            throw new ForbiddenException("ACCOUNT_NOT_ACTIVE", "Your account cannot back campaigns");
        }
    }

    private static MeResponse toResponse(Profile p) {
        MeResponse.Address address = p.street() == null ? null
                : new MeResponse.Address(p.street(), p.city(), p.postalCode(), p.country());
        return new MeResponse(p.userId(), p.fullName(), p.userName(), p.userEmail(),
                p.phoneNumber(), p.registrationDate(), p.accountType(),
                p.isCreator(), p.isBacker(), p.bio(), address);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
