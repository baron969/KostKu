-- CreateTable
CREATE TABLE `search_histories` (
    `id` CHAR(36) NOT NULL,
    `tenant_id` CHAR(36) NOT NULL,
    `query` VARCHAR(191) NULL,
    `district_slug` VARCHAR(80) NULL,
    `min_price` INTEGER NULL,
    `max_price` INTEGER NULL,
    `boarding_type` ENUM('MALE', 'FEMALE', 'MIXED') NULL,
    `facility_ids` JSON NULL,
    `available_only` BOOLEAN NOT NULL DEFAULT false,
    `sort` VARCHAR(20) NULL,
    `page` INTEGER NOT NULL DEFAULT 1,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `search_histories_tenant_id_created_at_idx`(`tenant_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `owner_contact_events` (
    `id` CHAR(36) NOT NULL,
    `tenant_id` CHAR(36) NOT NULL,
    `property_id` CHAR(36) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `owner_contact_events_tenant_id_created_at_idx`(`tenant_id`, `created_at`),
    INDEX `owner_contact_events_property_id_idx`(`property_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `search_histories` ADD CONSTRAINT `search_histories_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `owner_contact_events` ADD CONSTRAINT `owner_contact_events_tenant_id_fkey` FOREIGN KEY (`tenant_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `owner_contact_events` ADD CONSTRAINT `owner_contact_events_property_id_fkey` FOREIGN KEY (`property_id`) REFERENCES `properties`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
