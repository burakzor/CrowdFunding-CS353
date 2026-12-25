package com.crowdfunding.backend.features.pledge.model;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/** Maps the free-text country on a backer's address to the shipping regions in seed.sql. */
public final class ShippingDestination {

    private static final Set<String> EUROPE = Set.of(
            "AD", "AL", "AT", "BA", "BE", "BG", "BY", "CH", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR",
            "GB", "GI", "GR", "HR", "HU", "IE", "IS", "IT", "LI", "LT", "LU", "LV", "MC", "MD", "ME", "MK",
            "MT", "NL", "NO", "PL", "PT", "RO", "RS", "RU", "SE", "SI", "SK", "SM", "UA", "VA", "XK");
    private static final Map<String, String> COUNTRIES = countryCodes();

    private ShippingDestination() {}

    public static boolean matches(String country, String region) {
        if (country == null || country.isBlank()) {
            return false;
        }
        String code = COUNTRIES.get(normalize(country));
        if (code == null) {
            return false;
        }
        String destination = switch (code) {
            case "TR" -> "Turkey";
            case "CA", "MX", "US" -> "North America";
            default -> EUROPE.contains(code) ? "Europe" : "Rest of World";
        };
        return destination.equalsIgnoreCase(region);
    }

    private static Map<String, String> countryCodes() {
        Map<String, String> codes = new HashMap<>();
        for (String code : Locale.getISOCountries()) {
            Locale country = Locale.of("", code);
            codes.put(normalize(code), code);
            codes.put(normalize(country.getISO3Country()), code);
            codes.put(normalize(country.getDisplayCountry(Locale.ENGLISH)), code);
            codes.put(normalize(country.getDisplayCountry(Locale.of("tr"))), code);
        }
        codes.putAll(Map.of("turkey", "TR", "turkiye", "TR", "türkiye", "TR", "uk", "GB",
                "united states of america", "US", "czech republic", "CZ", "kosovo", "XK"));
        return Map.copyOf(codes);
    }

    private static String normalize(String value) {
        return value.strip().toLowerCase(Locale.ROOT).replace("i\u0307", "i");
    }
}
