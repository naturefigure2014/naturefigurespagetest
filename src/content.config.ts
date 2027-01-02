import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const contentLoader = (collection: string) =>
  glob({
    pattern: "**/*.md",
    base: `./src/content/${collection}`,
    generateId: ({ entry }) => entry.replace(/\\/g, "/").replace(/\.md$/i, "")
  });

const common = {
  title: z.string(),
    shortTitle: z.string().optional(),
  description: z.preprocess(
    (value) => value === null ? undefined : value,
    z.string().optional()
  ),
  date: z.coerce.date().optional(),
  tags: z.array(z.string()).default([])
};

const resourceSchema = z.object({
  image: z.union([z.string(), z.number()]).optional(),
  images: z.array(z.union([z.string(), z.number()])).optional(),
  description: z.string().optional()
});

const figures = defineCollection({
  loader: contentLoader("figures"),
  schema: z.object({
    ...common,
    contentType: z.enum(["figure", "title"]).default("figure"),
    titleEyebrow: z.string().optional(),
    titleSubtitle: z.string().optional(),
    title1: z.string().optional(),
    title2: z.string().optional(),
    kind: z.enum(["series", "singleLineup", "collection", "product"]).optional(),
    // titleId is the full TITLE content id, e.g.
    // kaiyodo/capsuleq/nihon-no-doubutsu-1
    titleId: z.string().optional(),
    // This is the stable lineup/figure ID inside a TITLE: 001, 002, ...
    figureId: z.string().optional(),
    maker: z.union([z.string(), z.array(z.string())]).optional(),
    sculptor: z.union([z.string(), z.array(z.string())]).optional(),
    sculptorIndexName: z.union([z.string().trim().min(1), z.array(z.string().trim().min(1))]).optional(),
    filterTags: z.array(z.string()).default([]),
    executiveProducer: z.string().optional(),
    freetag: z.array(z.object({
      label: z.string(),
      value: z.string(),
      url: z.string().url().regex(/^https?:\/\//i).optional()
    })).default([]),
    series: z.array(z.string()).default([]),
    // TITLE横断のジャンル分類（例: aquatic, animals, paleontology, culture）。
    genre: z.array(z.string()).default([]),
    seriesName: z.union([z.string(), z.array(z.string())]).optional(),
    releaseStart: z.string().optional(),
    // 購入年月・撮影年月（"YYYY" / "YYYY.MM" / "YYYY.MM.DD"）。基本情報に表示し、並び替えにも使う。
    purchaseDate: z.string().regex(/^\d{4}(\.\d{1,2})?(\.\d{1,2})?$/).optional(),
    photographedDate: z.string().regex(/^\d{4}(\.\d{1,2})?(\.\d{1,2})?$/).optional(),
    collectionStatus: z.enum(["owned", "notOwned", "exibition"]).optional(),
    speciesImagePriority: z.number().optional(),
    salesPeriod: z.string().regex(/^\d{4}\.\d{2}\.\d{2}-\d{4}\.\d{2}\.\d{2}$/).optional(),
    figureIds: z.array(z.string()).default([]),
    lineupHeading: z.string().optional(),
    lineupParentHeading: z.string().optional(),
    lineupParentDescription: z.string().optional(),
    lineupParentDescriptionMore: z.string().optional(),
    lineupTopHeading: z.string().optional(),
    lineupTopDescription: z.string().optional(),
    lineupTopDescriptionMore: z.string().optional(),
    lineupTopFigureIds: z.array(z.string()).default([]),
    lineupLayout: z.enum(["large"]).optional(),
    lineupShowEyebrow: z.boolean().optional(),
    // ラインナップの分類フィルタ選択肢。書いたタイトルページだけに表示し、各フィギュアのfilterTags[0]と突き合わせる。
    lineupFilter: z.array(z.string()).default([]),
    // trueのタイトルページは、各フィギュアのspeciesから大分類を引いて分類フィルタを表示する（filterTags不要）。
    lineupFilterBySpecies: z.boolean().optional(),
    // trueのタイトルページは、各フィギュアのspeciesからspecies.yamlのグループ名を引いて分類フィルタを表示する。
    lineupFilterBySpeciesGroup: z.boolean().optional(),
    lineupImages: z.record(z.union([z.string(), z.number()])).default({}),
    lineupGroups: z.array(z.object({
      title: z.string().default(""),
      figureIds: z.array(z.string()).min(1)
    })).default([]),
    // src/data/themes.yaml の subgroups 名を指定する（複数可）。
    themes: z.array(z.string()).default([]),
    speciesEntries: z.array(z.object({
      species: z.string(),
      speciesGroup: z.string().optional()
    })).default([]),
    collectionImage: z.union([z.string(), z.number()]).optional(),
    collectionImageCrop: z.object({
      aspectRatio: z.tuple([z.number().positive(), z.number().positive()]),
      position: z.tuple([
        z.number().min(0).max(100),
        z.number().min(0).max(100)
      ]).default([50, 50])
    }).optional(),
    // 個別フィギュアページ専用の集合写真（collectionImageより小さく表示）
    figureTopImage: z.union([z.string(), z.number()]).optional(),
    resources: z.object({
      guide: resourceSchema.optional(),
      displayPop: resourceSchema.optional(),
      capsule: resourceSchema.optional(),
      package: resourceSchema.optional(),
      salesLocation: resourceSchema.optional()
    }).default({}),
    relatedPostEmbed: z.string().optional(),
    species: z.string().optional(),
    speciesGroup: z.string().optional(),
    scientificName: z.string().optional(),
    releaseDate: z.union([z.coerce.date(), z.literal("-")]).optional(),
    size: z.string().optional(),
    price: z.string().optional(),
    // 画像は 1 / "001" / "001.jpg" / "/figures/.../001.jpg" のいずれでも指定可能。
    coverImage: z.union([z.string(), z.number()]).optional(),
    workIds: z.array(z.string()).default([]),
    // 関連するタイトルとして表示するページID（contentType: figure も可、複数可）。
    relatedTitles: z.array(z.string()).default([]),
    // 関連するフィギュアとして明示表示するページID（複数可）。未指定なら非表示。
    relatedFigures: z.array(z.string()).default([]),
    topics: z.array(z.object({
      title: z.string(),
      images: z.array(z.union([z.string(), z.number()])).default([]),
      comment: z.string().optional(),
      embedHtml: z.string().optional()
    })).default([])
  })
});

const seriesCardBadge = z.object({
  label: z.enum(["serieseNo", "limited", "notOwned", "exibition"]),
  text: z.string().optional(),
  backgroundColor: z.string().regex(/^#(?:[\da-fA-F]{3}|[\da-fA-F]{6}|[\da-fA-F]{8})$/).optional(),
  textColor: z.string().regex(/^#(?:[\da-fA-F]{3}|[\da-fA-F]{6}|[\da-fA-F]{8})$/).optional(),
  // 表示場所。省略時はバッジ種別ごとの既定（未入手・展示品は bottom-left、他は top-left）
  position: z.enum(["top-left", "top-right", "bottom-left", "bottom-right"]).optional()
});

const works = defineCollection({
  loader: contentLoader("works"),
  schema: z.union([
    z.object({
      ...common,
      type: z.enum(["painting", "custom", "diorama", "modification"]),
      originalFigure: z.string().optional(),
      workDate: z.coerce.date().optional(),
      images: z.array(z.string()).default([])
    }),
    z.object({ titleIds: z.array(z.string().min(1)) })
  ])
});

const blog = defineCollection({
  loader: contentLoader("blog"),
  schema: z.object({
    ...common,
    categories: z.array(z.enum(["diary", "event", "kaiyodo-ex", "zoo-aquarium", "museum", "figure-info", "making", "note"])).default(["note"]),
    relatedTitles: z.array(z.string()).default([]),
    relatedFigures: z.array(z.string()).default([]),
    relatedWorks: z.array(z.string()).default([]),
    coverImage: z.string().optional(),
    legacyPath: z.string().optional()
  })
});

const makers = defineCollection({
  loader: contentLoader("makers"),
  schema: z.object({
    maker: z.string(),
    pageTitle: z.string().optional(),
    pageEnglish: z.string().optional(),
    seriesPageSlug: z.string().optional(),
    titleSeries: z.string().optional(),
    genreSlug: z.string().optional(),
    pageDescription: z.string().optional(),
    titleHeading: z.string().optional(),
    english: z.string().optional(),
    heroSourceId: z.string().optional(),
    heroImage: z.union([z.string(), z.number()]).optional(),
    coverImage: z.union([z.string(), z.number()]).optional(),
    genreDescription: z.string().optional(),
    seriesDescription: z.string().optional(),
    genres: z.array(z.object({
      name: z.string(),
      href: z.string().default("#"),
      sourceId: z.string().optional(),
      image: z.union([z.string(), z.number()]).optional()
    })).default([]),
    freeThemesDescription: z.string().optional(),
    freeThemesSections: z.array(z.object({
      name: z.string(),
      format: z.string().optional(),
      cards: z.array(z.object({
        name: z.string(),
        href: z.string().default("#"),
        sourceId: z.string().optional(),
        image: z.union([z.string(), z.number()]).optional()
      })).default([])
    })).default([]),
    filters: z.array(z.enum(["size", "sculptor", "category", "region"])).default([]),
    seriesSections: z.array(z.object({
      name: z.string().optional(),
      listingName: z.string().optional(),
      format: z.string().optional(),
      href: z.string().optional(),
      description: z.string().optional(),
      descriptionMore: z.string().optional(),
      showAllFigures: z.boolean().default(false),
      itemIds: z.array(z.union([
        z.string(),
        z.object({
          id: z.string(),
          badges: z.array(seriesCardBadge).default([])
        })
      ])).default([]),
      titleIds: z.array(z.union([
        z.string(),
        z.object({
          id: z.string(),
          badges: z.array(seriesCardBadge).default([])
        })
      ])).default([]),
      maxFigures: z.number().optional(),
      cards: z.array(z.object({
        name: z.string(),
        href: z.string().default("#"),
        sourceId: z.string().optional(),
        image: z.union([z.string(), z.number()]).optional(),
        badges: z.array(seriesCardBadge).default([])
      })).default([]),
      maxTitles: z.number().optional()
    })).default([])
  })
});

const sculptors = defineCollection({
  loader: contentLoader("sculptors"),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    creators: z.array(z.object({
      name: z.string(),
      href: z.string().optional(),
      figureFolder: z.string().optional()
    }))
  })
});

export const collections = { figures, works, blog, makers, sculptors };

