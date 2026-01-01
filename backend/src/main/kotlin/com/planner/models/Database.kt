package com.planner.models

import org.jetbrains.exposed.dao.id.IntIdTable
import org.jetbrains.exposed.sql.javatime.timestamp

/**
 * Categories table - groups related goals together
 *
 * In Exposed, we define tables as objects extending IntIdTable (auto-increment int primary key).
 * Each property represents a column.
 */
object Categories : IntIdTable() {
    val name = varchar("name", 100)
    val color = varchar("color", 20)  // violet, sky, amber, emerald, rose
    val order = integer("order").default(0)
}

/**
 * Goals table - individual goals/tasks
 *
 * reference() creates a foreign key relationship to another table.
 */
object Goals : IntIdTable() {
    val categoryId = reference("category_id", Categories)
    val title = varchar("title", 500)
    val tag = varchar("tag", 50).nullable()
    val description = varchar("description", 500).nullable()
    val completed = bool("completed").default(false)
    val createdAt = timestamp("created_at")
    val updatedAt = timestamp("updated_at")
}
