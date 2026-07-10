import * as userService from "../services/userService.js";
import * as exerciseService from "../services/exerciseService.js";
import { isValidYMD, todayYMD } from "../utils/date.js";

function validateExerciseForm(body) {
  const errors = {};

  const descriptionInput = body?.description;
  const durationInput = body?.duration;
  const dateInput = body?.date;

  let normalizedDescription;

  if (descriptionInput === undefined || descriptionInput === null) {
    errors.description = "description is required";
  } else if (typeof descriptionInput !== "string") {
    errors.description = "description must be a string";
  } else if (descriptionInput.trim() === "") {
    errors.description = "description must not be empty";
  } else {
    normalizedDescription = descriptionInput.trim();
  }

  let parsedDuration;

  if (
    durationInput === undefined ||
    durationInput === null ||
    durationInput === ""
  ) {
    errors.duration = "duration is required";
  } else {
    const durationValue =
      typeof durationInput === "number" ? durationInput : Number(durationInput);

    if (Number.isNaN(durationValue) || !Number.isInteger(durationValue)) {
      errors.duration = "duration must be an integer";
    } else {
      parsedDuration = durationValue;
    }
  }

  let resolvedDate;

  const hasDateInput =
    dateInput !== undefined &&
    dateInput !== null &&
    String(dateInput).trim() !== "";

  if (hasDateInput) {
    if (typeof dateInput !== "string") {
      errors.date = "date must be a string";
    } else {
      const normalizedDate = dateInput.trim();

      if (!isValidYMD(normalizedDate)) {
        errors.date = "date must be a valid date in YYYY-MM-DD format";
      } else {
        resolvedDate = normalizedDate;
      }
    }
  } else {
    resolvedDate = todayYMD();
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    errors: {},
    value: {
      description: normalizedDescription,
      duration: parsedDuration,
      date: resolvedDate,
    },
  };
}

export async function createExercise(req, res) {
  const userId = Number(req.params._id);

  if (!Number.isInteger(userId) || userId < 1) {
    return res.status(404).json({ error: "user not found" });
  }

  try {
    const validationResult = validateExerciseForm(req.body);

    if (!("value" in validationResult)) {
      return res.status(400).json({ errors: validationResult.errors });
    }

    const createdExercise = await exerciseService.createExercise(
      userId,
      validationResult.value,
    );

    res.status(201).json(createdExercise);
  } catch (error) {
    if (error?.code === "USER_NOT_FOUND") {
      return res.status(404).json({ error: "user not found" });
    }

    console.error(error);
    res.status(500).json({ error: "server error" });
  }
}

export async function getUserExerciseLogs(req, res) {
  const userId = Number(req.params._id);

  if (!Number.isInteger(userId) || userId < 1) {
    return res.status(404).json({ error: "user not found" });
  }

  const query = req.query;
  const errors = {};

  let fromDate;

  const fromDateInput = query.from;

  if (fromDateInput !== undefined && String(fromDateInput).trim() !== "") {
    const normalizedFromDate = String(fromDateInput).trim();

    if (!isValidYMD(normalizedFromDate)) {
      errors.from = "from must be a valid date in YYYY-MM-DD format";
    } else {
      fromDate = normalizedFromDate;
    }
  }

  let toDate;

  const toDateInput = query.to;

  if (toDateInput !== undefined && String(toDateInput).trim() !== "") {
    const normalizedToDate = String(toDateInput).trim();

    if (!isValidYMD(normalizedToDate)) {
      errors.to = "to must be a valid date in YYYY-MM-DD format";
    } else {
      toDate = normalizedToDate;
    }
  }

  if (fromDate !== undefined && toDate !== undefined && fromDate > toDate) {
    errors.from = "from must be on or before to";
    errors.to = "to must be on or after from";
  }

  let limit;

  const limitInput = query.limit;

  if (limitInput !== undefined && String(limitInput).trim() !== "") {
    const parsedLimit = Number(limitInput);

    if (
      Number.isNaN(parsedLimit) ||
      !Number.isInteger(parsedLimit) ||
      parsedLimit < 1
    ) {
      errors.limit = "limit must be a positive integer";
    } else {
      limit = parsedLimit;
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const user = await userService.getUserById(userId);

    if (!user) {
      return res.status(404).json({ error: "user not found" });
    }

    const { logs, count } = await exerciseService.getExerciseLogForUser(
      userId,
      {
        from: fromDate,
        to: toDate,
        limit,
      },
    );

    res.json({
      id: user.id,
      username: user.username,
      logs,
      count,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "server error" });
  }
}
