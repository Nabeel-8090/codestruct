package config

import (
	"strconv"
	"strings"
)

func TrimValue(raw string) string {
	return strings.TrimSpace(raw)
}

func ParseBoolFlag(raw string, fallback bool) bool {
	switch strings.ToLower(TrimValue(raw)) {
	case "1", "true", "yes":
		return true
	case "0", "false", "no":
		return false
	default:
		return fallback
	}
}

func ParseBoundedInt(raw string, fallback, minVal, maxVal int) int {
	val, err := strconv.Atoi(TrimValue(raw))
	if err != nil {
		return fallback
	}
	if val < minVal {
		return minVal
	}
	if val > maxVal {
		return maxVal
	}
	return val
}

func ParseKeyValues(lines []string) map[string]string {
	out := make(map[string]string)
	for _, line := range lines {
		trimmed := TrimValue(line)
		if trimmed == "" || strings.HasPrefix(trimmed, "#") {
			continue
		}
		key, val, ok := strings.Cut(trimmed, "=")
		if !ok {
			continue
		}
		k := TrimValue(key)
		if k != "" {
			out[k] = TrimValue(val)
		}
	}
	return out
}
