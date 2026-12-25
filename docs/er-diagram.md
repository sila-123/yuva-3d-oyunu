# Veritabanı Varlık-İlişki Diyagramı (ER Diagram)

Bu doküman, **Sıcak Yuva 3D** ASP.NET Core backend projesinin `AppDbContext` ve EF Core `InitialCreate` (`20261225121453_InitialCreate`) migration'ı ile oluşturulan ilişkisel SQLite şemasını ve `GameProfiles.StateJson` içinde saklanan oyun dünyası alt varlıklarının mantıksal yapısını gösterir.

---

## 1. İlişkisel Veritabanı Şeması (EF Core & ASP.NET Core Identity)

```mermaid
erDiagram
    AspNetUsers ||--o| GameProfiles : "1-to-1 sahiplenir"
    AspNetUsers ||--o{ AspNetUserClaims : "sahip olur"
    AspNetUsers ||--o{ AspNetUserLogins : "harici giris"
    AspNetUsers ||--o{ AspNetUserTokens : "oturum jetonu"
    AspNetUsers ||--o{ AspNetUserRoles : "rol eslesmesi"
    AspNetRoles ||--o{ AspNetUserRoles : "atanir"
    AspNetRoles ||--o{ AspNetRoleClaims : "yetki tanimi"

    GameProfiles ||--o{ UserMasteredWords : "1-to-N ogrenilen kelimeler"
    VocabularyWords o{..o{ UserMasteredWords : "Code ile mantiksal eslesme"

    AspNetUsers {
        string Id PK
        string UserName
        string NormalizedUserName UK
        string Email
        string NormalizedEmail
        bool EmailConfirmed
        string PasswordHash
        string SecurityStamp
        string ConcurrencyStamp
        bool LockoutEnabled
        datetimeoffset LockoutEnd
        int AccessFailedCount
        datetime CreatedAtUtc
    }

    AspNetRoles {
        string Id PK
        string Name
        string NormalizedName UK
        string ConcurrencyStamp
    }

    AspNetUserRoles {
        string UserId PK_FK
        string RoleId PK_FK
    }

    AspNetUserClaims {
        int Id PK
        string UserId FK
        string ClaimType
        string ClaimValue
    }

    AspNetUserLogins {
        string LoginProvider PK
        string ProviderKey PK
        string UserId FK
        string ProviderDisplayName
    }

    AspNetUserTokens {
        string UserId PK_FK
        string LoginProvider PK
        string Name PK
        string Value
    }

    AspNetRoleClaims {
        int Id PK
        string RoleId FK
        string ClaimType
        string ClaimValue
    }

    GameProfiles {
        guid Id PK
        string UserId FK_UK
        int ProgressionVersion
        int Gold
        int Day
        string Language
        int Level
        string CefrTier
        string StateJson
        datetime CreatedAtUtc
        datetime UpdatedAtUtc
    }

    UserMasteredWords {
        guid Id PK
        guid GameProfileId FK
        string WordKey
        string CefrTier
        string Language
        datetime MasteredAtUtc
        datetime CreatedAtUtc
        datetime UpdatedAtUtc
    }

    VocabularyWords {
        guid Id PK
        string Code UK
        string WordTr
        string WordEn
        string CefrTier
        string Category
        string HintTr
        string Emoji
        string ModelId
        datetime CreatedAtUtc
        datetime UpdatedAtUtc
    }
```

---

## 2. `GameProfiles.StateJson` İçindeki Oyun Dünyası Alt Modelleri (Mantıksal ER)

Oyuncunun 3D dünyadaki bahçe parselleri (`gardenPlots`), kasaba arsaları (`town`), eve yerleştirdiği mobilyalar (`placedDecor`), günlük görevleri (`daily`) ve oda avı turu (`room`), anlık 60 FPS istemci senkronizasyonu ve esnek sahne kaydı için `GameProfiles.StateJson` alanında versiyonlu JSON belgesi (`ProgressionVersion = 2`) olarak saklanır:

```mermaid
erDiagram
    GameProfiles ||--|{ FarmPlots_JSON : "gardenPlots (6 parsel)"
    GameProfiles ||--|{ PropertyPlots_JSON : "town (plot1-plot3)"
    GameProfiles ||--o{ PlacedFurniture_JSON : "placedDecor dizisi"
    GameProfiles ||--|| DailyQuests_JSON : "daily gorev ve liste"

    GameProfiles {
        guid Id PK
        string UserId FK
        int Gold
        int Day
        int Level
        string CefrTier
        string StateJson
    }

    FarmPlots_JSON {
        int index
        string cropId
        long plantedAt
        int duration
        bool watered
        bool fertilized
    }

    PropertyPlots_JSON {
        string plotId
        bool owned
        int level
        string buildingType
        string windowStyle
        string doorStyle
        string floorPlan
    }

    PlacedFurniture_JSON {
        string uid
        string type
        float x
        float y
        float z
        float rotY
        string colorId
    }

    DailyQuests_JSON {
        bool shoppingClaimed
        array shoppingList
        array quests
    }
```

---

## 3. Ana Kısıtlamalar ve İndeksler

- **`IX_GameProfiles_UserId` (Unique):** Her Identity kullanıcısının (`AspNetUsers`) tam olarak 1 oyun profili (`GameProfiles`) bulunmasını ve silmede `ON DELETE CASCADE` temizliğini garanti eder.
- **`IX_UserMasteredWords_GameProfileId_WordKey_CefrTier_Language` (Unique):** Aynı kelimenin aynı dil ve CEFR seviyesinde mükerrer kaydedilmesini veritabanı düzeyinde engeller.
- **`IX_VocabularyWords_Code` (Unique):** Tohumlanan (`AppDbSeeder`) CEFR sözlük kelimelerinin idempotent şekilde eklenmesini ve hızlı sorgulanmasını sağlar.
