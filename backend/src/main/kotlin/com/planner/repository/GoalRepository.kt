package com.planner.repository

import com.planner.models.*
import org.jetbrains.exposed.sql.*
import org.jetbrains.exposed.sql.SqlExpressionBuilder.eq
import org.jetbrains.exposed.sql.transactions.transaction
import java.time.Instant

/**
 * Repository pattern - encapsulates all database operations for goals and categories.
 *
 * All database operations in Exposed must be wrapped in a `transaction { }` block.
 * This ensures proper connection handling and atomic operations.
 */
class GoalRepository {

    /**
     * Initialize the database - creates tables if they don't exist.
     * Called once at application startup.
     */
    fun init(database: Database) {
        transaction(database) {
            SchemaUtils.create(Categories, Goals)
        }
    }

    // ============ Category Operations ============

    fun getAllCategories(): List<CategoryResponse> = transaction {
        Categories
            .selectAll()
            .orderBy(Categories.order)
            .map { categoryRow ->
                val categoryId = categoryRow[Categories.id].value
                val goals = Goals
                    .selectAll().where { Goals.categoryId eq categoryId }
                    .map { it.toGoalResponse() }

                CategoryResponse(
                    id = categoryId,
                    name = categoryRow[Categories.name],
                    color = categoryRow[Categories.color],
                    order = categoryRow[Categories.order],
                    goals = goals
                )
            }
    }

    fun createCategory(request: CategoryRequest): CategoryResponse = transaction {
        val id = Categories.insertAndGetId {
            it[name] = request.name
            it[color] = request.color
            it[order] = request.order
        }

        CategoryResponse(
            id = id.value,
            name = request.name,
            color = request.color,
            order = request.order
        )
    }

    fun deleteCategory(id: Int): Boolean = transaction {
        // Delete all goals in this category first
        Goals.deleteWhere { categoryId eq id }
        Categories.deleteWhere { Categories.id eq id } > 0
    }

    // ============ Goal Operations ============

    fun getAllGoals(): List<GoalResponse> = transaction {
        Goals.selectAll().map { it.toGoalResponse() }
    }

    fun getGoalById(id: Int): GoalResponse? = transaction {
        Goals.selectAll().where { Goals.id eq id }
            .map { it.toGoalResponse() }
            .singleOrNull()
    }

    fun createGoal(request: GoalRequest): GoalResponse = transaction {
        val now = Instant.now()
        val id = Goals.insertAndGetId {
            it[categoryId] = request.categoryId
            it[title] = request.title
            it[tag] = request.tag
            it[description] = request.description
            it[completed] = false
            it[createdAt] = now
            it[updatedAt] = now
        }

        GoalResponse(
            id = id.value,
            categoryId = request.categoryId,
            title = request.title,
            tag = request.tag,
            description = request.description,
            completed = false,
            createdAt = now.toString(),
            updatedAt = now.toString()
        )
    }

    fun updateGoal(id: Int, request: GoalUpdateRequest): GoalResponse? = transaction {
        val updated = Goals.update({ Goals.id eq id }) {
            request.title?.let { value -> it[title] = value }
            request.tag?.let { value -> it[tag] = value }
            request.description?.let { value -> it[description] = value }
            request.completed?.let { value -> it[completed] = value }
            request.categoryId?.let { value -> it[categoryId] = value }
            it[updatedAt] = Instant.now()
        }

        if (updated > 0) getGoalById(id) else null
    }

    fun toggleGoal(id: Int): GoalResponse? = transaction {
        val goal = Goals.selectAll().where { Goals.id eq id }.singleOrNull()
            ?: return@transaction null

        val newCompleted = !goal[Goals.completed]
        Goals.update({ Goals.id eq id }) {
            it[completed] = newCompleted
            it[updatedAt] = Instant.now()
        }

        getGoalById(id)
    }

    fun deleteGoal(id: Int): Boolean = transaction {
        Goals.deleteWhere { Goals.id eq id } > 0
    }

    fun getStats(): StatsResponse = transaction {
        val total = Goals.selectAll().count().toInt()
        val completed = Goals.selectAll().where { Goals.completed eq true }.count().toInt()
        val percent = if (total > 0) (completed * 100) / total else 0

        StatsResponse(total, completed, percent)
    }

    // ============ Helper Extensions ============

    /**
     * Extension function to convert a database row to a GoalResponse.
     * This keeps the mapping logic clean and reusable.
     */
    private fun ResultRow.toGoalResponse() = GoalResponse(
        id = this[Goals.id].value,
        categoryId = this[Goals.categoryId].value,
        title = this[Goals.title],
        tag = this[Goals.tag],
        description = this[Goals.description],
        completed = this[Goals.completed],
        createdAt = this[Goals.createdAt].toString(),
        updatedAt = this[Goals.updatedAt].toString()
    )
}
