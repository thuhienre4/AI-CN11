"""Statistics for a pre-test / post-test game-based learning trial, without third-party libraries.

Within one group: paired t-test on post - pre, Cohen's d_z, and Hake's normalized gain.
Between the experimental and control group: Welch's t-test on the gains and Cohen's d with a pooled SD.
p-values are two-tailed and come from the Student t distribution (regularized incomplete beta function).
"""

import math


def mean(values: list[float]) -> float | None:
    return sum(values) / len(values) if values else None


def sd(values: list[float]) -> float | None:
    """Sample standard deviation (n - 1)."""
    if len(values) < 2:
        return None
    m = mean(values)
    return math.sqrt(sum((value - m) ** 2 for value in values) / (len(values) - 1))


def _betacf(a: float, b: float, x: float) -> float:
    # Continued fraction for the incomplete beta function (Numerical Recipes, modified Lentz).
    tiny, eps = 1e-30, 3e-12
    qab, qap, qam = a + b, a + 1.0, a - 1.0
    c, d = 1.0, 1.0 - qab * x / qap
    d = 1.0 / (d if abs(d) > tiny else tiny)
    h = d
    for m in range(1, 300):
        m2 = 2 * m
        aa = m * (b - m) * x / ((qam + m2) * (a + m2))
        d = 1.0 + aa * d
        d = 1.0 / (d if abs(d) > tiny else tiny)
        c = 1.0 + aa / c
        c = c if abs(c) > tiny else tiny
        h *= d * c
        aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))
        d = 1.0 + aa * d
        d = 1.0 / (d if abs(d) > tiny else tiny)
        c = 1.0 + aa / c
        c = c if abs(c) > tiny else tiny
        delta = d * c
        h *= delta
        if abs(delta - 1.0) < eps:
            break
    return h


def _betainc(a: float, b: float, x: float) -> float:
    if x <= 0:
        return 0.0
    if x >= 1:
        return 1.0
    front = math.exp(math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b) + a * math.log(x) + b * math.log(1 - x))
    if x < (a + 1) / (a + b + 2):
        return front * _betacf(a, b, x) / a
    return 1.0 - front * _betacf(b, a, 1 - x) / b


def t_two_tailed_p(t: float, df: float) -> float:
    if df <= 0 or math.isnan(t):
        return float("nan")
    if math.isinf(t):
        return 0.0
    return _betainc(df / 2, 0.5, df / (df + t * t))


def _rounded(value, digits=2):
    return None if value is None or (isinstance(value, float) and math.isnan(value)) else round(value, digits)


def normalized_gain(pre: float, post: float) -> float | None:
    """Hake's g for one learner on a 0-100 scale; undefined when the pre-test was already 100."""
    return None if pre >= 100 else (post - pre) / (100 - pre)


def paired_summary(pairs: list[tuple[float, float]]) -> dict:
    """Pre-test and post-test of the same learners, scores on 0-100."""
    pre = [p for p, _ in pairs]
    post = [q for _, q in pairs]
    gains = [q - p for p, q in pairs]
    n = len(pairs)
    mean_pre, mean_post, mean_gain, sd_gain = mean(pre), mean(post), mean(gains), sd(gains)
    t = p_value = d_z = None
    if n >= 2 and sd_gain:
        t = mean_gain / (sd_gain / math.sqrt(n))
        p_value = t_two_tailed_p(t, n - 1)
        d_z = mean_gain / sd_gain
    class_gain = None
    if mean_pre is not None and mean_pre < 100:
        class_gain = (mean_post - mean_pre) / (100 - mean_pre)
    return {
        "n": n,
        "mean_pre": _rounded(mean_pre),
        "sd_pre": _rounded(sd(pre)),
        "mean_post": _rounded(mean_post),
        "sd_post": _rounded(sd(post)),
        "mean_gain": _rounded(mean_gain),
        "sd_gain": _rounded(sd_gain),
        "normalized_gain": _rounded(class_gain, 3),
        "t": _rounded(t, 3),
        "df": n - 1 if n >= 2 else None,
        "p": _rounded(p_value, 4),
        "cohen_d": _rounded(d_z, 3),
    }


def compare_gains(experimental: list[float], control: list[float]) -> dict | None:
    """Welch's t-test on the gains of two independent groups and Cohen's d with a pooled SD."""
    n1, n2 = len(experimental), len(control)
    if n1 < 2 or n2 < 2:
        return None
    m1, m2, s1, s2 = mean(experimental), mean(control), sd(experimental), sd(control)
    v1, v2 = s1 ** 2 / n1, s2 ** 2 / n2
    if v1 + v2 == 0:
        return None
    t = (m1 - m2) / math.sqrt(v1 + v2)
    df = (v1 + v2) ** 2 / ((v1 ** 2 / (n1 - 1) if n1 > 1 else 0) + (v2 ** 2 / (n2 - 1) if n2 > 1 else 0))
    pooled = math.sqrt(((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / (n1 + n2 - 2))
    return {
        "difference_in_gain": _rounded(m1 - m2),
        "t": _rounded(t, 3),
        "df": _rounded(df, 1),
        "p": _rounded(t_two_tailed_p(t, df), 4),
        "cohen_d": _rounded((m1 - m2) / pooled, 3) if pooled else None,
    }


def effect_label(d: float | None) -> str:
    """Cohen's conventional reading of an effect size."""
    if d is None:
        return "chưa đủ dữ liệu"
    size = abs(d)
    return "không đáng kể" if size < 0.2 else "nhỏ" if size < 0.5 else "trung bình" if size < 0.8 else "lớn"
