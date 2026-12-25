package com.crowdfunding.backend.features.user.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.features.pledge.model.ShippingDestination;
import com.crowdfunding.backend.features.user.dto.request.UpdateAddressRequest;
import com.crowdfunding.backend.features.user.dto.request.UpdateBioRequest;
import com.crowdfunding.backend.features.user.dto.request.UpdateProfileRequest;
import com.crowdfunding.backend.features.user.dto.response.MeResponse;
import com.crowdfunding.backend.features.user.dto.response.UserSummaryResponse;
import com.crowdfunding.backend.features.user.model.AccountStatus;
import com.crowdfunding.backend.features.user.model.Profile;
import com.crowdfunding.backend.features.user.model.UserSummary;
import com.crowdfunding.backend.features.user.repository.UserRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private static final int MAX_PAGE_SIZE = 100;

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
        for (String region : userRepository.pendingShippingRegions(userId)) {
            if (!ShippingDestination.matches(country, region)) {
                throw new BusinessRuleException("SHIPPING_ADDRESS_REQUIRED",
                        "Keep an address in " + region + " until your physical rewards have shipped");
            }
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

    /** For administrators: searches the full name, user name and email. */
    @Transactional(readOnly = true)
    public PageResponse<UserSummaryResponse> getUsers(String query, AccountStatus status, int page, int size) {
        if (page < 0 || size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("INVALID_PAGE",
                    "page must be at least 0 and size between 1 and " + MAX_PAGE_SIZE);
        }
        String search = query.trim();
        List<UserSummaryResponse> users = userRepository
                .findUsers(search, status, size, (long) page * size).stream()
                .map(UserService::toSummary)
                .toList();
        return PageResponse.of(users, page, size, userRepository.countUsers(search, status));
    }

    @Transactional(readOnly = true)
    public UserSummaryResponse getUser(int userId) {
        return userRepository.findUser(userId)
                .map(UserService::toSummary)
                .orElseThrow(() -> new NotFoundException("USER_NOT_FOUND", "User not found"));
    }

    /** For administrators. Nobody can lock themselves out. */
    @Transactional
    public UserSummaryResponse updateStatus(int adminId, int userId, AccountStatus status) {
        if (adminId == userId) {
            throw new BusinessRuleException("OWN_ACCOUNT", "You can't change the status of your own account");
        }
        userRepository.updateStatus(userId, status);
        return getUser(userId);
    }

    /** For the security filter: the account is suspended, disabled or gone. */
    @Transactional(readOnly = true)
    public boolean isBlocked(int userId) {
        return !userRepository.isActive(userId);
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

    private static UserSummaryResponse toSummary(UserSummary u) {
        List<String> roles = new ArrayList<>();
        if (u.isAdmin()) {
            roles.add("ADMIN");
        }
        if (u.isCreator()) {
            roles.add("CREATOR");
        }
        if (u.isBacker()) {
            roles.add("BACKER");
        }
        return new UserSummaryResponse(u.userId(), u.fullName(), u.userName(), u.userEmail(),
                roles, u.registrationDate(), u.status().name());
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
