package noctilux.tokens

// GENERATED from packages/tokens/tokens.json (DTCG). Do not edit by hand.
// Each DTCG level has its own Kotlin object to prevent property collisions.
// Migration: NoctiluxTokens.Color.Semantic.accent (instead of Color.accent).
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

object NoctiluxTokens {
  object Color {
    object Primitive {
      val ink = android.graphics.Color.argb(255, 255, 255, 255)
      val surface = android.graphics.Color.argb(255, 17, 27, 33)
      val bg = android.graphics.Color.argb(255, 11, 20, 26)
      val shadow = android.graphics.Color.argb(255, 0, 0, 0)
      val accent = android.graphics.Color.argb(255, 37, 211, 102)
      val accentStrong = android.graphics.Color.argb(255, 0, 168, 132)
      val info = android.graphics.Color.argb(255, 52, 183, 241)
      val danger = android.graphics.Color.argb(255, 255, 75, 75)
      val warning = android.graphics.Color.argb(255, 245, 158, 11)
      val muted = android.graphics.Color.argb(255, 134, 150, 160)
      val data1 = android.graphics.Color.argb(255, 37, 211, 102)
      val data2 = android.graphics.Color.argb(255, 52, 183, 241)
      val data3 = android.graphics.Color.argb(255, 168, 85, 247)
      val data4 = android.graphics.Color.argb(255, 59, 130, 246)
      val data5 = android.graphics.Color.argb(255, 234, 179, 8)
      val data6 = android.graphics.Color.argb(255, 6, 182, 212)
      val data7 = android.graphics.Color.argb(255, 236, 72, 153)
      val data8 = android.graphics.Color.argb(255, 139, 92, 246)
    }
    object Semantic {
      val text = android.graphics.Color.argb(255, 255, 255, 255)
      val textMuted = android.graphics.Color.argb(255, 134, 150, 160)
      val textOnAccentStrong = android.graphics.Color.argb(255, 11, 20, 26)
      val surface = android.graphics.Color.argb(255, 17, 27, 33)
      val surface2 = android.graphics.Color.argb(255, 17, 27, 33)
      val bg = android.graphics.Color.argb(255, 11, 20, 26)
      val accent = android.graphics.Color.argb(255, 37, 211, 102)
      val accentStrong = android.graphics.Color.argb(255, 0, 168, 132)
      val info = android.graphics.Color.argb(255, 52, 183, 241)
      val danger = android.graphics.Color.argb(255, 255, 75, 75)
      val warning = android.graphics.Color.argb(255, 245, 158, 11)
      val borderControl = android.graphics.Color.argb(255, 74, 101, 116)
      val borderDivider = android.graphics.Color.argb(255, 42, 57, 66)
      val borderSubtle = android.graphics.Color.argb(15, 255, 255, 255)
      val shadow = android.graphics.Color.argb(255, 0, 0, 0)
    }
    object Component {
      val buttonPrimaryBg = android.graphics.Color.argb(255, 0, 168, 132)
      val buttonPrimaryText = android.graphics.Color.argb(255, 11, 20, 26)
      val buttonSecondaryBg = android.graphics.Color.argb(255, 17, 27, 33)
      val buttonSecondaryBorder = android.graphics.Color.argb(255, 74, 101, 116)
      val buttonSecondaryText = android.graphics.Color.argb(255, 255, 255, 255)
      val buttonGhostBorder = android.graphics.Color.argb(255, 37, 211, 102)
      val buttonGhostText = android.graphics.Color.argb(255, 37, 211, 102)
      val buttonDangerBg = android.graphics.Color.argb(255, 255, 75, 75)
      val buttonDangerText = android.graphics.Color.argb(255, 255, 255, 255)
      val inputBg = android.graphics.Color.argb(255, 17, 27, 33)
      val inputBorder = android.graphics.Color.argb(255, 74, 101, 116)
      val inputText = android.graphics.Color.argb(255, 255, 255, 255)
      val inputFocusRing = android.graphics.Color.argb(255, 37, 211, 102)
      val modalSurface = android.graphics.Color.argb(255, 17, 27, 33)
      val modalBorder = android.graphics.Color.argb(255, 74, 101, 116)
      val toastSurface = android.graphics.Color.argb(255, 17, 27, 33)
      val statCardSurface = android.graphics.Color.argb(255, 17, 27, 33)
      val cardSurface = android.graphics.Color.argb(255, 17, 27, 33)
    }
  }

  object Dp {
    object Primitive {
      val spaceXs = 8.dp
      val spaceSm = 16.dp
      val spaceMd = 24.dp
      val spaceLg = 32.dp
      val spaceXl = 48.dp
      val space2Xl = 64.dp
      val space3Xl = 96.dp
      val radiusXs = 4.dp
      val radiusSm = 8.dp
      val radius = 12.dp
      val radiusLg = 20.dp
      val radiusPill = 100.dp
      val borderWidth = 1.dp
      val borderWidthControl = 1.5.dp
    }
    object Semantic {
      val spaceXs = 8.dp
      val spaceSm = 16.dp
      val spaceMd = 24.dp
      val spaceLg = 32.dp
      val spaceXl = 48.dp
      val space2Xl = 64.dp
      val space3Xl = 96.dp
      val radiusXs = 4.dp
      val radiusSm = 8.dp
      val radius = 12.dp
      val radiusLg = 20.dp
      val radiusPill = 100.dp
      val borderWidth = 1.dp
      val borderWidthControl = 1.5.dp
    }
    object Component {
      val zModal = 1000.dp
      val zBackdrop = 999.dp
      val zToast = 10000.dp
      val breakpointSm = 640.dp
      val breakpointMd = 768.dp
      val breakpointLg = 1024.dp
    }
  }

  object Sp {
    object Primitive {
      val textMicro = 9.sp
      val textTech = 10.sp
      val textLabel = 11.sp
      val textSm = 12.sp
      val textBody = 14.sp
      val textLg = 16.sp
    }
    object Semantic {
      val textMicro = 9.sp
      val textTech = 10.sp
      val textLabel = 11.sp
      val textSm = 12.sp
      val textBody = 14.sp
      val textLg = 16.sp
    }
    object Component {
    }
  }

  object Duration {
    object Primitive {
      val durationInstant = 100L
      val durationFast = 150L
      val durationBase = 250L
      val durationSlow = 400L
    }
    object Semantic {
      val durationInstant = 100L
      val durationFast = 150L
      val durationBase = 250L
      val durationSlow = 400L
    }
    object Component {
    }
  }

  object Shadow {
    object Primitive {
    }
    object Semantic {
    }
    object Component {
      // glowSm: color={"r":37,"g":211,"b":102}, blur=10, spread=0, offset=(0,0), opacity=0.25
      // glowMd: color={"r":37,"g":211,"b":102}, blur=20, spread=0, offset=(0,0), opacity=0.35
      // glowLg: color={"r":37,"g":211,"b":102}, blur=40, spread=0, offset=(0,0), opacity=0.2
      // focusRing: color={"r":37,"g":211,"b":102}, blur=0, spread=3, offset=(0,0), opacity=0.15
      // modalShadow: color={"r":0,"g":0,"b":0}, blur=60, spread=0, offset=(0,20), opacity=0.5
      // backdrop: color={"r":0,"g":0,"b":0}, blur=0, spread=0, offset=(0,0), opacity=0.85
    }
  }
}
